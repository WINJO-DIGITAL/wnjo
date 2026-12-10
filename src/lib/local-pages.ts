import { ONE_OFF_TIERS, SUBSCRIPTIONS, WEBSITE_PLANS, formatGBP } from "./pricing";

/**
 * The two local landing pages: web design in Blackpool, and across the wider Fylde Coast. Each has its own words, its
 * own rows and its own questions so neither repeats the other. Every figure comes from lib/pricing.
 * Each FAQ answer is a direct answer of roughly 40 to 60 words, so answer engines can quote it whole.
 */
export type LocalPageId = "web-design-blackpool" | "web-design-fylde-coast";

export type LocalPage = {
  path: `/${LocalPageId}`;
  /** Page <title> (the brand is added by the layout) and meta description. */
  title: string;
  description: string;
  eyebrow: string;
  heading: string;
  /** The italic serif half of the heading. */
  headingEm: string;
  lede: string;
  /** A labelled table: who or where, and what we build for them. */
  rows: { caption: string; columns: [string, string]; items: [string, string][] };
  faqs: { q: string; short: string; a: string }[];
};

const core = formatGBP(WEBSITE_PLANS.bronze.monthly);
const bespoke = formatGBP(ONE_OFF_TIERS.essential.from);
const booking = formatGBP(SUBSCRIPTIONS.simplify.monthly);

export const LOCAL_PAGES: Record<LocalPageId, LocalPage> = {
  "web-design-blackpool": {
    path: "/web-design-blackpool",
    title: "Web design Blackpool",
    description: `Web design in Blackpool: managed websites from ${core} a month with hosting and care, or bespoke websites from ${bespoke}. Based in Thornton-Cleveleys.`,
    eyebrow: "Web design · Blackpool",
    heading: "Web design in Blackpool,",
    headingEm: "looked after for you.",
    lede: `Websites for Blackpool businesses, from ${core} a month with hosting, updates and support, or designed from scratch from ${bespoke}.`,
    rows: {
      caption: "Who we build for in Blackpool",
      columns: ["Business", "What the website does"],
      items: [
        ["Guest houses, hotels and holiday lets", "Rooms, prices and direct booking enquiries, so fewer bookings go through commission sites."],
        ["Cafés, bars and restaurants", "Menus, opening hours and table enquiries that work on a phone on the Prom."],
        ["Trades and home services", "Services by area, a quote form with photos, and click-to-call for urgent jobs."],
        ["Taxis and airport transfers", "Fixed prices, online booking and an operator app, like the system built for EV Exec."],
        ["Salons, clinics and fitness", "Treatments and classes with online booking and reminders."],
      ],
    },
    faqs: [
      {
        q: "How much does a website cost in Blackpool?",
        short: `From ${core} a month`,
        a: `A small business website in Blackpool usually costs £500 to £5,000 to buy outright, or £50 to £200 a month as a managed plan. With WINJO DIGITAL, managed websites start at ${core} a month including hosting, updates and support, with no minimum term, and bespoke websites start at ${bespoke}.`,
      },
      {
        q: "Are you a Blackpool web designer?",
        short: "Yes, just up the coast",
        a: "Yes. WINJO DIGITAL is based in Thornton-Cleveleys, a few miles north of Blackpool town centre, and works with businesses across Blackpool, the Fylde Coast and Lancashire. You deal directly with the person who designs, builds and looks after your website, from the first message to every change after launch.",
      },
      {
        q: "How long does a new website take?",
        short: "Usually about two weeks",
        a: "A managed website is usually live within about two weeks of you sending your content and choosing a plan. A bespoke website takes longer, depending on the number of pages and features, and the timeline is set out in your written proposal before you pay anything. You see a preview and approve it before launch.",
      },
      {
        q: "Will my website show up on Google in Blackpool?",
        short: "Built for local search",
        a: "Every managed website is built for local search: page titles and descriptions for your services and towns, business details search engines can read, a map on the contact page, and Google Business Profile setup or optimisation at launch. Nobody can guarantee a position on Google, but these foundations give you the best start.",
      },
      {
        q: "Can you add online booking to my website?",
        short: `Yes, from ${booking} a month`,
        a: `Yes. Simple online booking can be added to a managed website as an extra. For transfer firms, guest houses or anything that needs payments, an operator app and automation, our booking systems start at ${booking} a month with a setup fee, or can be bought outright. We quote in writing first.`,
      },
    ],
  },
  "web-design-fylde-coast": {
    path: "/web-design-fylde-coast",
    title: "Web design on the Fylde Coast",
    description: `Web design for Lytham St Annes, Cleveleys, Fleetwood, Poulton-le-Fylde and the Fylde Coast. Managed websites from ${core} a month, bespoke from ${bespoke}.`,
    eyebrow: "Web design · Fylde Coast",
    heading: "Websites for the Fylde Coast,",
    headingEm: "from the Fylde Coast.",
    lede: `From Fleetwood to Lytham St Annes: managed websites from ${core} a month, or bespoke websites from ${bespoke}, from a designer based in Thornton-Cleveleys.`,
    rows: {
      caption: "Towns we cover on the Fylde Coast",
      columns: ["Town", "Who we build for"],
      items: [
        ["Thornton-Cleveleys", "Our home town: shops, trades and local services."],
        ["Lytham St Annes", "Independent shops, cafés, boutiques and professional services."],
        ["Fleetwood", "Hospitality, marine and maritime trades, and local services."],
        ["Poulton-le-Fylde", "Clinics, salons, restaurants and independent retailers."],
        ["Kirkham and the rural Fylde", "Farms, holiday lets, wedding venues and countryside businesses."],
        ["Preston and wider Lancashire", "Growing firms that need a booking system, a portal or custom software."],
      ],
    },
    faqs: [
      {
        q: "Do you work with businesses across the Fylde Coast?",
        short: "Fleetwood to Lytham",
        a: "Yes. WINJO DIGITAL is based in Thornton-Cleveleys and designs websites for businesses in Blackpool, Lytham St Annes, Fleetwood, Cleveleys, Poulton-le-Fylde, Kirkham and Preston. Everything can be done by phone, email and your online account, so you never need to travel, and you always deal with the same person.",
      },
      {
        q: "What is a managed website?",
        short: "We run it for you",
        a: `A managed website is designed, hosted, maintained and updated for one monthly payment. You send changes and we make them, and the design is refreshed regularly so it never dates. Plans start at ${core} a month, are rolling monthly with no minimum term, and your domain and content always stay yours.`,
      },
      {
        q: "Can I own my website outright instead?",
        short: `Yes, from ${bespoke}`,
        a: `Yes. A bespoke website is designed from scratch, paid for up front and yours on full payment. Prices start at ${bespoke} for up to five pages. You get a fixed price in a written proposal within one working day, and nothing is charged until you accept it. Hosting and care are optional.`,
      },
      {
        q: "Can you help with my Google Business Profile?",
        short: "Included at launch",
        a: "Yes. Every managed website includes Google Business Profile setup or optimisation at launch: the right categories, service areas for the Fylde Coast towns you cover, photos, services and a link from your website. It is often the first thing local customers see, so it matters as much as the website itself.",
      },
      {
        q: "Do you build websites for holiday lets and guest houses?",
        short: "Yes, with direct enquiries",
        a: "Yes. Holiday lets, apartments and guest houses are a big part of the Fylde Coast, and a good website lets guests see rooms, prices and availability and enquire or book directly, so you pay less commission. We are also building FYStay, our own stays platform for local hosts.",
      },
    ],
  },
};
