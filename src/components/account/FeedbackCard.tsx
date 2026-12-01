"use client";

import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Stage } from "@/lib/build-journey";
import { REVISION_LIMITS, REVISION_ROUNDS_INCLUDED, REVISION_STATUSES, isUnfinished, type RevisionRow } from "@/lib/build-revisions";
import { Confirmation } from "./Confirmation";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

/**
 * The customer's feedback on their website: ask for changes, approve the preview, and see every change asked for
 * with where it has got to. Approving the preview sends it on for our own checks; it never makes anything public.
 */
export function FeedbackCard({
  client,
  briefId,
  stage,
  revisions,
  onChanged,
}: {
  client: SupabaseClient;
  briefId: string;
  stage: Stage;
  revisions: RevisionRow[];
  onChanged: () => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [approved, setApproved] = useState(false);

  const canAsk = stage === "preview" || stage === "changes";
  const unfinished = revisions.filter((r) => isUnfinished(r.status)).length;
  const roundsLeft = Math.max(0, REVISION_ROUNDS_INCLUDED - revisions.length);
  if (!canAsk && revisions.length === 0 && !approved) return null;

  const send = async (payload: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    const { data } = await client.auth.getSession();
    const token = data.session?.access_token;
    const res = token
      ? await fetch("/api/briefs/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ briefId, ...payload }),
        }).catch(() => null)
      : null;
    const json = (await res?.json().catch(() => null)) as { error?: string; number?: number } | null;
    setBusy(false);
    if (!res?.ok) {
      setError(json?.error && json.error !== "not_found" ? json.error : "That didn't go through. Please try again.");
      return null;
    }
    return json ?? {};
  };

  const requestChanges = async () => {
    const json = await send({ action: "request_changes", text });
    if (!json) return;
    setText("");
    setSent(json.number ?? null);
    onChanged();
  };

  const approve = async () => {
    const json = await send({ action: "approve_preview" });
    if (!json) return;
    setApproved(true);
    onChanged();
  };

  // "Not yet" opens the notes box. Once changes are being made, the box stays open so more can be added.
  const showNotes = asking || stage === "changes";

  return (
    <div className="build-offer build-feedback">
      {approved && <Confirmation title="Thank you. We'll let you know as soon as your website is live." />}

      {canAsk && !approved && (
        <>
          <p className="build-feedback__question">{stage === "preview" ? "Happy with it?" : "We're making your changes. Add anything else below."}</p>
          {stage === "preview" && unfinished === 0 && !showNotes && (
            <div className="btn-row">
              <button type="button" className="btn btn--primary" disabled={busy} onClick={() => void approve()}>
                {busy ? "Sending…" : "Yes, I'm happy"}
              </button>
              <button type="button" className="btn btn--secondary" disabled={busy} onClick={() => setAsking(true)}>
                Not yet
              </button>
            </div>
          )}
          {showNotes && (
            <>
              <label htmlFor={`feedback-${briefId}`} className="acct-label">
                What would you like changed?
              </label>
              <textarea
                id={`feedback-${briefId}`}
                className="acct-input"
                rows={3}
                maxLength={REVISION_LIMITS.text}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setSent(null);
                }}
              />
              <p className="build-card__meta">
                {roundsLeft > 0
                  ? `${roundsLeft} of ${REVISION_ROUNDS_INCLUDED} ${roundsLeft === 1 ? "round" : "rounds"} of changes left`
                  : "You've used your included changes. Contact us if you'd like more."}
              </p>
              {sent !== null && (
                <p role="status" className="acct-meta">
                  Change {sent} sent. We&apos;ll update you here.
                </p>
              )}
              <div className="btn-row">
                <button type="button" className="btn btn--primary" disabled={busy || text.trim().length < REVISION_LIMITS.minText} onClick={() => void requestChanges()}>
                  {busy ? "Sending…" : "Send changes"}
                </button>
                {stage === "preview" && (
                  <button type="button" className="btn btn--secondary" disabled={busy} onClick={() => setAsking(false)}>
                    Back
                  </button>
                )}
              </div>
            </>
          )}
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
        </>
      )}

      {revisions.length > 0 && (
        <ol className="build-revisions" role="list" aria-label="Changes you've asked for">
          {[...revisions].sort((a, b) => b.number - a.number).map((r) => (
            <li key={r.id}>
              <p className="build-revision__head">
                <strong>Change {r.number}</strong>
                <span className={`build-revision__status is-${r.status}`}>{REVISION_STATUSES[r.status]}</span>
                <span className="acct-meta">{day.format(new Date(r.created_at))}</span>
              </p>
              <p className="build-revision__text">{r.request}</p>
              {r.response && (
                <p className="build-revision__reply">
                  <span className="acct-label">Our reply</span> {r.response}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
