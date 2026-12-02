import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BRIEF_BUCKET } from "@/lib/brief-store";
import {
  APPROVALS,
  STAGES,
  canDecide,
  cleanProposal,
  goLivePlan,
  proposalTransition,
  stageBlocker,
  type ApprovalKind,
  type ApprovalRecord,
  type ProposalAction,
  type ProposalStatus,
  type Route,
  type Stage,
} from "@/lib/build-journey";
import { notificationMailConfig, sendEmail } from "@/lib/mailer";
import { handedOverEmail, previewReadyAgainEmail, previewReadyEmail, proposalReadyEmail } from "@/lib/build-emails";
import { HANDOVER_CHECKLIST, missingChecklist } from "@/lib/handover-pack";
import { createHandoverPack, type PackBrief } from "@/lib/handover-pack-store";
import { revisionTransition, stageAfterResolve, type RevisionStatus } from "@/lib/build-revisions";
import { serviceClient } from "@/lib/quote-store";
import { buildHandoffBrief } from "@/lib/website-handoff";
import { cleanPreviewUrl, MANUAL_PREVIEW_STAGES } from "@/lib/manual-preview";
import type { BriefFile, WebsiteBrief } from "@/lib/website-brief";
import { staffFromRequest, type Staff } from "@/lib/staff-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const note = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

type Brief = {
  id: string;
  tenant_id: string;
  reference: string;
  email: string;
  name: string;
  route: Route;
  stage: Stage;
  brief: { files?: BriefFile[] };
  balance_paid_at?: string | null;
  figures?: { mode?: string } | null;
};

async function loadBrief(db: SupabaseClient, staff: Staff, id: unknown): Promise<Brief | null> {
  if (typeof id !== "string" || !UUID.test(id)) return null;
  const { data } = await db
    .from("website_briefs")
    .select("id, tenant_id, reference, email, name, route, stage, brief, balance_paid_at, figures")
    .eq("id", id)
    .eq("tenant_id", staff.tenantId)
    .maybeSingle();
  return (data as Brief | null) ?? null;
}

async function logEvent(db: SupabaseClient, staff: Staff, briefId: string, kind: string, detail: Record<string, unknown>) {
  const { error } = await db.from("website_brief_events").insert({
    tenant_id: staff.tenantId,
    brief_id: briefId,
    kind,
    detail,
    actor_type: "staff",
    actor_user: staff.userId,
    actor_email: staff.email,
  });
  if (error) console.error(`Brief event not recorded: ${error.code ?? "unknown"}`);
}

/**
 * Staff actions on website briefs. Every action is checked against the signed-in person's role and recorded against
 * them. The database repeats the key rules, so a mistake here can't publish a website or approve a price.
 *
 * - stage: move a brief along its path (live needs all four approvals; payment on a bespoke brief needs an accepted
 *   proposal).
 * - approve: record a quality, pricing, contract or publication decision.
 * - note: add an internal note to the history.
 * - manual_release: send a hand-built website to the customer as an https address. The build moves to "Awaiting customer review"
 *   (or stays there, for a new version) and the customer is emailed. manual_withdraw takes it back.
 * - file_link: a one-minute download link for a file attached to the brief.
 * - handoff: the whole brief as Markdown, ready to paste into a CLAUDE.md, with hour-long download links for the files.
 * - handover_pack: build the website pack for a website bought outright and return a ten-minute download link.
 * - handover: hand a paid website over. Needs the whole handover checklist ticked.
 * - proposal_save: create or edit a draft proposal.
 * - proposal: submit, approve, reject, send or withdraw a proposal.
 * - revision: start, finish or decline a change the customer asked for. A decline needs a reason the customer can
 *   read. When the last open change is finished the build goes back to the customer's review and they are emailed.
 */
export async function POST(request: NextRequest) {
  const db = serviceClient();
  if (!db) return fail(503, "not_configured");
  const staff = await staffFromRequest(db, request.headers.get("authorization"));
  if (!staff) return fail(401, "sign_in");
  const body = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const brief = await loadBrief(db, staff, body.briefId);
  if (!brief) return fail(404, "not_found");

  if (body.action === "stage") {
    const target = typeof body.stage === "string" && body.stage in STAGES ? (body.stage as Stage) : null;
    if (!target) return fail(422, "Unknown stage.");
    if (target === brief.stage) return NextResponse.json({ ok: true });
    const [{ data: approvals }, { data: accepted }] = await Promise.all([
      db.from("build_approvals").select("kind, decision, created_at").eq("brief_id", brief.id),
      db.from("website_proposals").select("id").eq("brief_id", brief.id).eq("status", "accepted").limit(1),
    ]);
    const blocker = stageBlocker(target, {
      route: brief.route,
      approvals: (approvals ?? []) as ApprovalRecord[],
      proposalAccepted: (accepted ?? []).length > 0,
    });
    if (blocker) return fail(409, blocker);
    // Only an owner or admin can make a website public.
    if (target === "live" && staff.role === "staff") return fail(403, "Only an owner or admin can mark a website live.");
    const { error } = await db.from("website_briefs").update({ stage: target }).eq("id", brief.id).eq("stage", brief.stage);
    if (error) return fail(409, error.code === "42501" ? "The approvals for going live aren't complete." : "The stage couldn't be changed.");
    await logEvent(db, staff, brief.id, "stage", { from: brief.stage, to: target, note: note(body.note, 500) });
    return NextResponse.json({ ok: true });
  }

  // One click to launch. The customer has approved the preview and paid, so Pricing and Contract are recorded for them
  // (noted as automatic in the history); the owner or admin pressing Go live signs off Quality, if nobody has, and
  // Publication. The database still refuses Live without all four approvals, so this only ever does what Approvals would.
  if (body.action === "go-live") {
    if (staff.role === "staff") return fail(403, "Only an owner or admin can put a website live.");
    const [{ data: approvals }, { data: accepted }, { data: released }] = await Promise.all([
      db.from("build_approvals").select("kind, decision, created_at").eq("brief_id", brief.id),
      db.from("website_proposals").select("id").eq("brief_id", brief.id).eq("status", "accepted").limit(1),
      db.from("website_site_builds").select("id").eq("brief_id", brief.id).eq("status", "released").limit(1),
    ]);
    const plan = goLivePlan({
      buildReleased: (released ?? []).length > 0,
      stage: brief.stage,
      route: brief.route,
      oneOff: brief.figures?.mode === "oneOff",
      balancePaid: Boolean(brief.balance_paid_at),
      proposalAccepted: (accepted ?? []).length > 0,
      approvals: (approvals ?? []) as ApprovalRecord[],
      qualityChecked: body.qualityChecked === true,
    });
    if (!plan.ok) return fail(409, plan.reason);
    for (const kind of plan.record) {
      const automatic = kind === "pricing" || kind === "contract";
      const text = automatic ? "Recorded automatically at go live: the customer approved their website and paid." : "Recorded at go live.";
      const { error } = await db.from("build_approvals").insert({
        tenant_id: staff.tenantId,
        brief_id: brief.id,
        kind,
        decision: "approved",
        note: text,
        decided_by: staff.userId,
        decided_by_email: staff.email,
        decided_by_role: staff.role,
      });
      if (error) return fail(500, "The approvals couldn't be recorded, so the website has not gone live.");
      await logEvent(db, staff, brief.id, "approval", { kind, decision: "approved", note: text });
    }
    const { error } = await db.from("website_briefs").update({ stage: "live" }).eq("id", brief.id).eq("stage", brief.stage);
    if (error) return fail(409, error.code === "42501" ? "The approvals for going live aren't complete." : "The website couldn't be put live.");
    await logEvent(db, staff, brief.id, "stage", { from: brief.stage, to: "live", note: "Go live" });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "approve") {
    const kind = typeof body.kind === "string" && body.kind in APPROVALS ? (body.kind as ApprovalKind) : null;
    const decision = body.decision === "approved" || body.decision === "rejected" ? body.decision : null;
    const text = note(body.note);
    if (!kind || !decision) return fail(422, "Choose an approval and a decision.");
    if (!canDecide(staff.role, kind)) return fail(403, `Only an owner or admin can decide ${APPROVALS[kind].label.toLowerCase()}.`);
    if (decision === "rejected" && !text) return fail(422, "Say why, so the team knows what to fix.");
    const { error } = await db.from("build_approvals").insert({
      tenant_id: staff.tenantId,
      brief_id: brief.id,
      kind,
      decision,
      note: text,
      decided_by: staff.userId,
      decided_by_email: staff.email,
      decided_by_role: staff.role,
    });
    if (error) return fail(500, "The decision couldn't be recorded.");
    await logEvent(db, staff, brief.id, "approval", { kind, decision, note: text });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "expected") {
    const raw = body.date;
    const date = raw === null || raw === "" ? null : typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : undefined;
    if (date === undefined) return fail(422, "Choose a valid date.");
    const { error } = await db.from("website_briefs").update({ expected_by: date }).eq("id", brief.id);
    if (error) return fail(500, "The date couldn't be saved.");
    await logEvent(db, staff, brief.id, "expected", { to: date });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "note") {
    const text = note(body.text);
    if (!text) return fail(422, "Write a note first.");
    await logEvent(db, staff, brief.id, "note", { text });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "manual_release") {
    const cleaned = cleanPreviewUrl(body.url);
    if (!cleaned.ok) return fail(422, cleaned.reason);
    if (!(MANUAL_PREVIEW_STAGES as readonly string[]).includes(brief.stage)) return fail(409, "A website can be sent to the customer once they have paid, and before it goes live.");
    const again = brief.stage === "preview" || brief.stage === "changes";
    const now = new Date().toISOString();
    const { error } = await db.from("website_briefs").update({ manual_preview_url: cleaned.url, manual_preview_at: now }).eq("id", brief.id).eq("tenant_id", staff.tenantId);
    if (error) return fail(500, "The address couldn't be saved.");
    let stage: Stage = brief.stage;
    if (brief.stage !== "preview") {
      const { data: moved } = await db.from("website_briefs").update({ stage: "preview" }).eq("id", brief.id).eq("stage", brief.stage).select("id");
      if (Array.isArray(moved) && moved.length) stage = "preview";
    }
    // A new address answers the changes asked for, so they close here, and the customer can say yes or ask again.
    if (again) {
      await db.from("build_revisions").update({ status: "done", response: "We've made the changes. Please have a look.", resolved_at: now }).eq("brief_id", brief.id).in("status", ["open", "in_progress"]);
    }
    await logEvent(db, staff, brief.id, "preview", { action: "released", kind: "manual", host: new URL(cleaned.url).host });
    if (stage !== brief.stage) await logEvent(db, staff, brief.id, "stage", { from: brief.stage, to: stage, note: "A hand-built website was sent to the customer." });
    const config = notificationMailConfig();
    if (config) {
      const site = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://winjodigital.co.uk").replace(/\/+$/, "");
      const { data: who } = await db.from("website_briefs").select("name, email, reference").eq("id", brief.id).maybeSingle();
      const person = (who as { name: string; email: string; reference: string } | null) ?? { name: brief.name, email: brief.email, reference: brief.reference };
      const email = (again ? previewReadyAgainEmail : previewReadyEmail)({ name: person.name, reference: person.reference, accountUrl: `${site}/account` });
      await sendEmail(config, { to: person.email, subject: email.subject, text: email.text }, "Preview ready");
    }
    return NextResponse.json({ ok: true, stage, url: cleaned.url });
  }

  if (body.action === "manual_withdraw") {
    const { error } = await db.from("website_briefs").update({ manual_preview_url: null }).eq("id", brief.id).eq("tenant_id", staff.tenantId);
    if (error) return fail(500, "It couldn't be taken back.");
    await logEvent(db, staff, brief.id, "preview", { action: "withdrawn", kind: "manual" });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "handoff") {
    const { data: extra } = await db.from("website_briefs").select("business_name, figures, created_at").eq("id", brief.id).maybeSingle();
    const more = (extra as { business_name: string | null; figures: { package?: string } | null; created_at: string } | null) ?? { business_name: null, figures: null, created_at: "" };
    const files = await Promise.all(
      (brief.brief.files ?? []).map(async (f) => {
        const { data } = await db.storage.from(BRIEF_BUCKET).createSignedUrl(f.path, 3600, { download: f.name });
        return { name: f.name, type: f.type, size: f.size, role: f.role, alt: f.alt, url: data?.signedUrl };
      }),
    );
    const site = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://winjodigital.co.uk").replace(/\/+$/, "");
    const markdown = buildHandoffBrief({
      reference: brief.reference,
      businessName: more.business_name || brief.name,
      contactName: brief.name,
      email: brief.email,
      plan: more.figures?.package ?? (brief.route === "proposal" ? "Bespoke" : "Website"),
      sentOn: more.created_at ? more.created_at.slice(0, 10).split("-").reverse().join("/") : undefined,
      brief: brief.brief as WebsiteBrief,
      files,
      adminUrl: `${site}/admin#builds`,
    });
    await logEvent(db, staff, brief.id, "note", { note: "The brief was copied for a hand-built website." });
    return NextResponse.json({ markdown });
  }

  if (body.action === "file_link") {
    const file = (brief.brief.files ?? []).find((f) => f.path === body.path);
    if (!file) return fail(404, "not_found");
    const { data, error } = await db.storage.from(BRIEF_BUCKET).createSignedUrl(file.path, 60, { download: file.name });
    if (error || !data) return fail(500, "The file couldn't be opened.");
    return NextResponse.json({ url: data.signedUrl });
  }

  if (body.action === "proposal_save") {
    if (brief.route !== "proposal") return fail(422, "Standard packages are priced from the catalogue, not a proposal.");
    const cleaned = cleanProposal(body);
    if (!cleaned.ok) return fail(422, cleaned.reason);
    const row = {
      summary: cleaned.draft.summary,
      lines: cleaned.draft.lines,
      setup_pence: Math.round(cleaned.totals.setup * 100),
      monthly_pence: Math.round(cleaned.totals.monthly * 100),
      one_off_pence: Math.round(cleaned.totals.oneOff * 100),
    };
    if (typeof body.proposalId === "string" && UUID.test(body.proposalId)) {
      const { data, error } = await db
        .from("website_proposals")
        .update(row)
        .eq("id", body.proposalId)
        .eq("brief_id", brief.id)
        .eq("status", "draft")
        .select("id");
      if (error || !data?.length) return fail(409, "Only a draft proposal can be edited.");
      await logEvent(db, staff, brief.id, "proposal", { action: "edited", proposalId: body.proposalId });
      return NextResponse.json({ ok: true, id: body.proposalId });
    }
    const { data: open } = await db
      .from("website_proposals")
      .select("id")
      .eq("brief_id", brief.id)
      .in("status", ["draft", "pending_approval", "approved", "sent"])
      .limit(1);
    if ((open ?? []).length) return fail(409, "This brief already has an open proposal. Withdraw it first.");
    const reference = `WP-${randomBytes(3).toString("hex").toUpperCase()}`;
    const { data, error } = await db
      .from("website_proposals")
      .insert({ ...row, tenant_id: staff.tenantId, brief_id: brief.id, reference, source: "staff", prepared_by: staff.userId })
      .select("id")
      .single();
    if (error || !data) return fail(500, "The proposal couldn't be saved.");
    const id = (data as { id: string }).id;
    await logEvent(db, staff, brief.id, "proposal", { action: "created", proposalId: id, reference });
    if (brief.stage === "brief_received" || brief.stage === "reviewing") {
      await db.from("website_briefs").update({ stage: "proposal" }).eq("id", brief.id);
      await logEvent(db, staff, brief.id, "stage", { from: brief.stage, to: "proposal" });
    }
    return NextResponse.json({ ok: true, id });
  }

  if (body.action === "proposal") {
    const id = typeof body.proposalId === "string" && UUID.test(body.proposalId) ? body.proposalId : null;
    const action = body.op as ProposalAction;
    if (!id || !["submit", "approve", "reject", "send", "withdraw"].includes(action)) return fail(422, "invalid");
    const { data: p } = await db
      .from("website_proposals")
      .select("id, reference, status, setup_pence, monthly_pence, one_off_pence")
      .eq("id", id)
      .eq("brief_id", brief.id)
      .maybeSingle();
    const proposal = p as { id: string; reference: string; status: ProposalStatus; setup_pence: number; monthly_pence: number; one_off_pence: number } | null;
    if (!proposal) return fail(404, "not_found");
    const step = proposalTransition(proposal.status, action, staff.role);
    if (!step.ok) return fail(403, step.reason);
    const text = note(body.note);

    if (action === "approve" || action === "reject") {
      if (action === "reject" && !text) return fail(422, "Say why, so it can be corrected.");
      // The pricing decision is the approval; the database refuses to approve a proposal without it.
      const { error: aErr } = await db.from("build_approvals").insert({
        tenant_id: staff.tenantId,
        brief_id: brief.id,
        proposal_id: proposal.id,
        kind: "pricing",
        decision: action === "approve" ? "approved" : "rejected",
        note: text,
        decided_by: staff.userId,
        decided_by_email: staff.email,
        decided_by_role: staff.role,
      });
      if (aErr) return fail(500, "The decision couldn't be recorded.");
    }
    const now = new Date().toISOString();
    const update: Record<string, unknown> = { status: step.to };
    if (action === "approve") Object.assign(update, { approved_by: staff.userId, approved_at: now });
    if (action === "send") update.sent_at = now;
    const { data: changed, error } = await db
      .from("website_proposals")
      .update(update)
      .eq("id", proposal.id)
      .eq("status", proposal.status)
      .select("id");
    if (error || !changed?.length) return fail(409, "The proposal changed in the meantime. Refresh and try again.");
    await logEvent(db, staff, brief.id, "proposal", { action, proposalId: proposal.id, reference: proposal.reference, note: text });

    if (action === "send") {
      const config = notificationMailConfig();
      if (config) {
        const site = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://winjodigital.co.uk";
        const email = proposalReadyEmail({ name: brief.name, reference: proposal.reference, accountUrl: `${site.replace(/\/+$/, "")}/account` });
        await sendEmail(config, { to: brief.email, subject: email.subject, text: email.text }, "Proposal ready");
      }
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "handover_pack") {
    // Staff download the same pack the customer will get, to check it before handing the website over.
    if (brief.route !== "proposal") return fail(422, "Only a website bought outright has a website pack.");
    const { data: full } = await db
      .from("website_briefs")
      .select("id, tenant_id, reference, name, business_name, brief, handed_over_at")
      .eq("id", brief.id)
      .eq("tenant_id", staff.tenantId)
      .maybeSingle();
    if (!full) return fail(404, "not_found");
    const pack = await createHandoverPack(db, full as PackBrief);
    return pack.ok ? NextResponse.json({ url: pack.url, files: pack.files }) : fail(502, pack.error);
  }

  if (body.action === "handover") {
    // Handing a website over gives it away, so it needs the same standing as publishing one.
    if (!canDecide(staff.role, "publication")) return fail(403, "Only an owner or admin can hand a website over.");
    if (brief.route !== "proposal") return fail(422, "Only a website bought outright is handed over.");
    const { data: dates } = await db.from("website_briefs").select("balance_paid_at, handed_over_at").eq("id", brief.id).maybeSingle();
    const d = dates as { balance_paid_at: string | null; handed_over_at: string | null } | null;
    if (!d?.balance_paid_at) return fail(409, "The final payment hasn't been received yet.");
    if (d.handed_over_at) return fail(409, "This website has already been handed over.");
    // The checklist is checked here, not only on the screen, so no request can skip it.
    const missing = missingChecklist(body.checklist);
    if (missing.length) return fail(422, `Tick every item on the handover checklist first. Still to do: ${missing.join("; ")}.`);
    const message = note(body.note);
    const { data: changed, error } = await db
      .from("website_briefs")
      .update({ handed_over_at: new Date().toISOString() })
      .eq("id", brief.id)
      .is("handed_over_at", null)
      .select("id");
    if (error || !changed?.length) return fail(409, "This website changed in the meantime. Refresh and try again.");
    await logEvent(db, staff, brief.id, "note", { handover: "done", note: message, checklist: HANDOVER_CHECKLIST.map((i) => i.id) });
    // A website we don't host is finished once it's handed over; one we host goes live through the approvals as usual.
    if (brief.stage !== "live") {
      const { error: moveError } = await db.from("website_briefs").update({ stage: "closed" }).eq("id", brief.id).eq("stage", brief.stage);
      if (!moveError) await logEvent(db, staff, brief.id, "stage", { from: brief.stage, to: "closed", note: "Handed over to the customer." });
    }
    const config = notificationMailConfig();
    if (config) {
      const site = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://winjodigital.co.uk";
      const email = handedOverEmail({ name: brief.name, reference: brief.reference, accountUrl: `${site.replace(/\/+$/, "")}/account`, message });
      await sendEmail(config, { to: brief.email, subject: email.subject, text: email.text }, "Website handed over");
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "revision") {
    const id = typeof body.revisionId === "string" && UUID.test(body.revisionId) ? body.revisionId : null;
    const op = body.op === "start" || body.op === "done" || body.op === "decline" ? body.op : null;
    if (!id || !op) return fail(422, "invalid");
    const { data: found } = await db.from("build_revisions").select("id, number, status").eq("id", id).eq("brief_id", brief.id).maybeSingle();
    const revision = found as { id: string; number: number; status: RevisionStatus } | null;
    if (!revision) return fail(404, "not_found");

    const text = note(body.note);
    const step = revisionTransition(revision.status, op, text);
    if (!step.ok) return fail(step.kind === "note" ? 422 : 409, step.reason);

    const finished = step.to === "done" || step.to === "declined";
    const update: Record<string, unknown> = { status: step.to };
    if (text) update.response = text;
    if (finished) Object.assign(update, { resolved_at: new Date().toISOString(), resolved_by: staff.userId });
    const { data: changed, error } = await db.from("build_revisions").update(update).eq("id", revision.id).eq("status", revision.status).select("id");
    if (error || !changed?.length) return fail(409, "This change was updated in the meantime. Refresh and try again.");
    await logEvent(db, staff, brief.id, "revision", {
      action: op === "start" ? "started" : step.to,
      number: revision.number,
      note: text,
    });

    let stage: Stage = brief.stage;
    if (finished) {
      const { data: left } = await db.from("build_revisions").select("id").eq("brief_id", brief.id).in("status", ["open", "in_progress"]);
      const back = stageAfterResolve(brief.stage, ((left ?? []) as unknown[]).length);
      if (back) {
        const { error: moveError } = await db.from("website_briefs").update({ stage: back }).eq("id", brief.id).eq("stage", brief.stage);
        if (!moveError) {
          stage = back;
          await logEvent(db, staff, brief.id, "stage", { from: brief.stage, to: back, note: "All the requested changes are finished." });
          const config = notificationMailConfig();
          if (config) {
            const site = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://winjodigital.co.uk";
            const email = previewReadyAgainEmail({ name: brief.name, reference: brief.reference, accountUrl: `${site.replace(/\/+$/, "")}/account` });
            await sendEmail(config, { to: brief.email, subject: email.subject, text: email.text }, "Changes ready");
          }
        }
      }
    }
    return NextResponse.json({ ok: true, stage });
  }

  return fail(422, "Unknown action.");
}
