import { CARE_PLANS, ONE_OFF_TIERS, REFRESH, WEBSITE_PLANS, formatGBP } from "@/lib/pricing";
import { projects, showsAddress } from "@/lib/projects";
import { articles } from "@/lib/articles";
import { contactPhoneE164, local, siteUrl, socialProfiles } from "@/lib/site";

export const dynamic = "force-static";

/**
 * A plain-text summary of the business for AI tools (llms.txt). It is built from the same price list and project list
 * the pages use, so it can never state a price or a client the website doesn't.
 */
export function GET() {
  const base = (siteUrl() ?? "https://winjodigital.co.uk").replace(/\/+$/, "");
  const plans = (["bronze", "silver", "gold"] as const).map((id) => `- ${WEBSITE_PLANS[id].name}: ${formatGBP(WEBSITE_PLANS[id].monthly)} a month, up to ${WEBSITE_PLANS[id].pages} pages. ${WEBSITE_PLANS[id].tagline}`);
  const tiers = (["essential", "professional", "premium"] as const).map((id) => `- ${ONE_OFF_TIERS[id].name}: from ${formatGBP(ONE_OFF_TIERS[id].from)}, up to ${ONE_OFF_TIERS[id].pageLimit} pages. ${ONE_OFF_TIERS[id].summary}`);
  const hosting = (["hosting", "care", "carePlus"] as const).map((id) => `- ${CARE_PLANS[id].label}: ${formatGBP(CARE_PLANS[id].monthly)} a month. ${CARE_PLANS[id].summary}`);
  const text = [
    "# WINJO DIGITAL",
    "",
    `> A web design business based in ${local.addressLine}, serving Blackpool, the Fylde Coast, Lancashire and the rest of the UK. Managed websites are built on a sector design and tailored to the business, for one monthly payment. Website projects are designed from scratch and bought outright.`,
    "",
    `For the complete version (every price, service, area served, question and contact detail) see ${base}/llms-full.txt`,
    "",
    "## Location and areas served",
    `- Based in: ${local.addressLine}, United Kingdom`,
    `- Areas served: ${local.areasServed.join(", ")}, and the rest of the UK remotely`,
    `- Founder: ${local.founder.name}`,
    "",
    "## Managed websites (monthly, no minimum term)",
    "A sector design tailored to the business, plus hosting, maintenance, updates and support, in one monthly payment. Cancel any time.",
    ...plans,
    `Every plan includes WINJO Refresh, a design refresh every ${REFRESH.everyMonths} months. Core includes a visual refresh, Plus an enhanced refresh, and Pro a complete refresh.`,
    "Every plan also includes a quote and enquiry form (a choice of the client's services, an optional photo, emailed to the client), a WhatsApp click-to-chat button, a click-to-call button and a sticky mobile call bar, a reviews section for reviews the client supplies, opening hours and areas covered, local SEO basics (business details for search, a map on the contact page, and a title and description for each page), and Google Business Profile setup or optimisation at launch with a link from the site.",
    "WhatsApp and the testimonials section are included on every managed plan. Advanced enquiry forms means extra questions or a second form, beyond that standard enquiry form, and stays an optional extra.",
    "",
    "## Own your website (bought outright)",
    "A website designed from scratch, paid up front and yours on full payment. A written proposal confirms the price before anything is paid.",
    ...tiers,
    "",
    "## Hosting and care (for a website you own)",
    "Rolling monthly. Cancel any time, and your plan runs to the end of the month you have paid for.",
    ...hosting,
    "",
    "## Also",
    "- Booking system development",
    "- Custom software and app development",
    "",
    "## Our work",
    ...projects.map((p) => `- ${p.name}: ${p.sector}${p.inDevelopment ? " (in development)" : ""}. ${showsAddress(p) ? p.url : `${base}/work#${p.slug}`}`),
    "",
    "## Pages",
    `- [Managed websites](${base}/managed-websites)`,
    `- [Pricing](${base}/pricing)`,
    `- [Own your website](${base}/website-projects)`,
    `- [Hosting only](${base}/build/hosting)`,
    `- [Our work](${base}/work)`,
    `- [Questions](${base}/faq)`,
    `- [Contact](${base}/contact)`,
    `- [Web design Blackpool](${base}/web-design-blackpool)`,
    `- [Web design Fylde Coast](${base}/web-design-fylde-coast)`,
    `- [Winjo Dispatch](${base}/booking-software/dispatch)`,
    `- [About and founder](${base}/about)`,
    `- [Full details for AI tools](${base}/llms-full.txt)`,
    "",
    "## Guides",
    ...articles.map((a) => `- [${a.title}](${base}/resources/${a.slug})`),
    "",
    "## Contact",
    `- Enquiries: ${base}/contact`,
    ...(contactPhoneE164 ? [`- Telephone: ${contactPhoneE164}`] : []),
    ...socialProfiles.map((p) => `- ${p.label}: ${p.href}`),
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
