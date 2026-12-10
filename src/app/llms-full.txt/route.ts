import { articles } from "@/lib/articles";
import { faqs } from "@/lib/faq";
import { LOCAL_PAGES } from "@/lib/local-pages";
import {
  ADD_ONS,
  CARE_PLANS,
  DAY_RATE,
  DELIVERY,
  ONE_OFF_TIERS,
  REFRESH,
  SCOPED_FROM,
  SUBSCRIPTIONS,
  VAT_NOTE,
  WEBSITE_PLANS,
  formatGBP,
} from "@/lib/pricing";
import { projects, showsAddress } from "@/lib/projects";
import { contactPhoneE164, local, site, siteUrl, socialProfiles } from "@/lib/site";

export const dynamic = "force-static";

/**
 * The full plain-text description of the business for AI tools (llms-full.txt), the long companion to llms.txt.
 * Like llms.txt it is built from the same price list, projects, questions and local pages the website shows, so it can
 * never state a price, a client or an answer the website doesn't.
 */
export function GET() {
  const base = (siteUrl() ?? "https://winjodigital.co.uk").replace(/\/+$/, "");
  const planIds = ["bronze", "silver", "gold"] as const;
  const tierIds = ["essential", "professional", "premium"] as const;
  const addOn = (a: { label: string; monthly: number | null; oneOff: number | null; from?: boolean }) => {
    const prices = [
      a.monthly !== null ? `${a.from ? "from " : ""}${formatGBP(a.monthly)} a month` : null,
      a.oneOff !== null ? `${a.from ? "from " : ""}${formatGBP(a.oneOff)} one-off` : null,
    ].filter(Boolean);
    return `- ${a.label}: ${prices.length ? prices.join(", or ") : "quoted"}`;
  };
  const answer = (q: string, a: string) => [`### ${q}`, a, ""];

  const text = [
    `# ${site.name}`,
    "",
    `> ${site.name} is a web design and software business based in ${local.addressLine}, United Kingdom. It designs, hosts and looks after websites for small businesses in Blackpool, the Fylde Coast, Lancashire and across the UK: managed websites from ${formatGBP(WEBSITE_PLANS.bronze.monthly)} a month with no minimum term, bespoke websites bought outright from ${formatGBP(ONE_OFF_TIERS.essential.from)}, booking systems, and custom apps and business software.`,
    "",
    `Short version: ${base}/llms.txt`,
    "",
    "## At a glance",
    `- Business: ${site.name} (web design, hosting, booking systems and custom software)`,
    `- Founder: ${local.founder.name}`,
    `- Based in: ${local.addressLine}, United Kingdom`,
    `- Areas served: ${local.areasServed.join(", ")}, and the rest of the UK remotely`,
    `- Office hours: ${local.openingHours.days[0]} to ${local.openingHours.days[local.openingHours.days.length - 1]}, ${local.openingHours.opens} to ${local.openingHours.closes} (UK time)`,
    `- Prices: managed websites from ${formatGBP(WEBSITE_PLANS.bronze.monthly)} a month; bespoke websites from ${formatGBP(ONE_OFF_TIERS.essential.from)}; booking systems from ${formatGBP(SUBSCRIPTIONS.simplify.monthly)} a month`,
    `- VAT: ${VAT_NOTE}`,
    `- Website: ${base}`,
    "",
    "## Managed websites (monthly, no minimum term)",
    `A website built on a sector design and tailored to the business, then hosted, maintained, updated and supported for one monthly payment. Rolling monthly with no minimum term. Usually live within ${DELIVERY.liveWithinDays} days of receiving the business's goals, pages and style. The domain and the content supplied are always the customer's.`,
    "",
    ...planIds.flatMap((id) => {
      const p = WEBSITE_PLANS[id];
      return [`### ${p.name}: ${formatGBP(p.monthly)} a month, up to ${p.pages} pages`, `${p.tagline} ${p.summary}`, ...p.includes.map((i) => `- ${i}`), ""];
    }),
    `WINJO Refresh: every plan includes a planned design refresh every ${REFRESH.everyMonths} months (Core: visual refresh, Plus: enhanced refresh, Pro: complete refresh).`,
    "",
    "## Bespoke websites (bought outright)",
    "Designed from scratch, paid up front and owned by the customer on full payment. A written proposal with a fixed price is sent within one working day, and nothing is charged until it is accepted. A 50% deposit starts the build.",
    ...tierIds.map((id) => `- ${ONE_OFF_TIERS[id].name}: from ${formatGBP(ONE_OFF_TIERS[id].from)}, up to ${ONE_OFF_TIERS[id].pageLimit} pages. ${ONE_OFF_TIERS[id].summary}`),
    "",
    "## Hosting and care (for a website the customer owns)",
    ...(["hosting", "care", "carePlus"] as const).map((id) => `- ${CARE_PLANS[id].label}: ${formatGBP(CARE_PLANS[id].monthly)} a month. ${CARE_PLANS[id].summary}`),
    "",
    "## Add-ons",
    ...Object.values(ADD_ONS).map(addOn),
    `- Extra work outside a plan's allowance: ${formatGBP(DAY_RATE)} a day`,
    "",
    "## Booking systems",
    `A bespoke booking system with payments, the business's branding and an operator app. ${SUBSCRIPTIONS.simplify.name}: ${formatGBP(SUBSCRIPTIONS.simplify.monthly)} a month with a ${formatGBP(SUBSCRIPTIONS.simplify.setup)} setup fee, or from ${formatGBP(SCOPED_FROM.bookingSystem)} bought outright. Details: ${base}/booking-software`,
    "",
    "### Winjo Dispatch",
    `Website, booking system and operator app for airport transfer and private hire firms. Launch offer: £999 upfront for the first five operators, with the first month of hosting and Stripe set-up free. Details: ${base}/booking-software/dispatch`,
    "",
    "## Custom apps and business software",
    `Web and mobile apps, customer portals, platforms, internal tools and integrations. ${SUBSCRIPTIONS.build.name}: from ${formatGBP(SUBSCRIPTIONS.build.monthly)} a month, or from ${formatGBP(SCOPED_FROM.software)} bought outright. Scoped and quoted in writing. Details: ${base}/app-development`,
    "",
    "## Local coverage: Blackpool and the Fylde Coast",
    ...Object.values(LOCAL_PAGES).flatMap((p) => [
      `### ${p.title} (${base}${p.path})`,
      p.lede,
      ...p.rows.items.map(([who, what]) => `- ${who}: ${what}`),
      "",
    ]),
    "## Our work",
    ...projects.map((p) => `- ${p.name} (${p.sector}, ${p.location})${p.inDevelopment ? " (in development)" : ""}: ${p.summary} ${showsAddress(p) ? p.url : `${base}/work#${p.slug}`}`),
    "",
    "## Frequently asked questions",
    "",
    ...Object.values(LOCAL_PAGES).flatMap((p) => p.faqs.flatMap((f) => answer(f.q, f.a))),
    ...faqs.flatMap((f) => answer(f.q, f.a)),
    "## Guides",
    ...articles.flatMap((a) => [`### ${a.title}`, `${base}/resources/${a.slug}`, a.answer ?? a.description, ""]),
    "## Contact",
    `- Enquiry form: ${base}/contact`,
    `- Get a written proposal: ${base}/build/project`,
    `- Choose a managed plan: ${base}/pricing`,
    ...(contactPhoneE164 ? [`- Telephone: ${contactPhoneE164}`] : []),
    ...socialProfiles.map((p) => `- ${p.label}: ${p.href}`),
    `- Based in: ${local.addressLine}`,
    "",
    "## Pages",
    `- [Home](${base})`,
    `- [Managed websites](${base}/managed-websites)`,
    `- [Pricing](${base}/pricing)`,
    `- [WINJO Refresh](${base}/winjo-refresh)`,
    `- [Own your website](${base}/website-projects)`,
    `- [Booking systems](${base}/booking-software)`,
    `- [Winjo Dispatch](${base}/booking-software/dispatch)`,
    `- [Apps and software](${base}/app-development)`,
    `- [Web design Blackpool](${base}/web-design-blackpool)`,
    `- [Web design Fylde Coast](${base}/web-design-fylde-coast)`,
    `- [Our work](${base}/work)`,
    `- [About](${base}/about)`,
    `- [Questions](${base}/faq)`,
    `- [Resources](${base}/resources)`,
    `- [Contact](${base}/contact)`,
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
