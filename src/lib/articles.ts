import { ADD_ONS, CARE_PLANS, ONE_OFF_TIERS, SCOPED_FROM, SUBSCRIPTIONS, WEBSITE_PLANS, formatGBP } from "./pricing";

/**
 * Resources: practical articles for small businesses. Each one states only what WINJO DIGITAL actually does, as set out on the
 * pricing page and in the terms. Add articles here; the index, article pages, breadcrumbs and sitemap pick them up.
 */
export type Article = {
  slug: string;
  title: string;
  description: string;
  /** ISO date the article was first published. */
  published: string;
  /** ISO date of the last real change, if any (sitemap lastmod and dateModified). */
  updated?: string;
  /**
   * The question answered in 40 to 60 words, shown first. Answer engines and AI search quote a short, direct answer,
   * so it states the facts plainly and stands on its own.
   */
  answer?: string;
  sections: { heading: string; paragraphs: string[] }[];
};

export const articles: Article[] = [
  {
    slug: "how-ordering-a-website-works",
    title: "What happens when you order a website from us",
    description: "Each step from choosing a plan to launch, and how owning your website outright differs: the first payment, your goals, design, build, launch and care.",
    published: "2026-11-07",
    sections: [
      {
        heading: "Choose a plan and pay your first month",
        paragraphs: [
          "Pick a plan on the pricing page and enter your name and email. Managed websites start from £99 a month, with no minimum term.",
          "You pay your first month securely through Stripe. WINJO DIGITAL is not VAT registered, so no VAT is added.",
        ],
      },
      {
        heading: "Tell us about your website",
        paragraphs: [
          "Sign in to your account with the email you ordered with and tell us your goals, the pages you need and the style you like. It takes a few minutes, and you can add files too.",
          "We start designing as soon as we have them.",
        ],
      },
      {
        heading: "Design, build and review",
        paragraphs: [
          "We design the site around your business and build it for phones first. You can follow progress in your account, where each stage and update is posted as it happens.",
          "When a preview is ready, you look it over and tell us what to change before anything goes live.",
        ],
      },
      {
        heading: "Launch and ongoing care",
        paragraphs: [
          "Managed websites include hosting, maintenance and support for as long as you subscribe, on a rolling monthly subscription with no minimum term. Your domain name and the content you supply are always yours.",
        ],
      },
      {
        heading: "If you would rather own your website",
        paragraphs: [
          "Choose Own your website and answer a few questions. We send a written proposal within one working day, and nothing is charged until you accept it. A 50% deposit then starts the build, and the website is yours on full payment. Website projects start from £999.",
          "A website project includes launch support. After that, you can host it yourself, or choose managed hosting from £49 a month, which covers hosting, the SSL certificate, uptime monitoring, security updates and technical support.",
        ],
      },
    ],
  },
  {
    slug: "how-much-does-a-website-cost-in-blackpool",
    title: "How much does a website cost in Blackpool?",
    description: `Typical UK website prices for Blackpool and Fylde Coast businesses, what WINJO DIGITAL charges, and the running costs people forget.`,
    published: "2026-12-10",
    answer: `A small business website in Blackpool typically costs £500 to £5,000 to build outright, or £50 to £200 a month as a managed plan. At WINJO DIGITAL, managed websites start at ${formatGBP(WEBSITE_PLANS.bronze.monthly)} a month with hosting, updates and support and no minimum term, and bespoke websites start at ${formatGBP(ONE_OFF_TIERS.essential.from)}.`,
    sections: [
      {
        heading: "Three ways to pay for a website",
        paragraphs: [
          "Do it yourself on a website builder: usually £15 to £40 a month, plus the hours it takes you to design, write and keep it up to date.",
          "Buy it outright from a web designer or agency: usually £500 to £5,000 for a small business website in the UK, and more for an online shop or custom features. Hosting and changes are normally extra.",
          "A managed website: usually £50 to £200 a month, with the design, hosting, security and changes included. You spread the cost and someone else looks after it.",
        ],
      },
      {
        heading: "What WINJO DIGITAL charges",
        paragraphs: [
          `Managed websites: Core is ${formatGBP(WEBSITE_PLANS.bronze.monthly)} a month for up to ${WEBSITE_PLANS.bronze.pages} pages, Plus is ${formatGBP(WEBSITE_PLANS.silver.monthly)} a month for up to ${WEBSITE_PLANS.silver.pages} pages and Pro is ${formatGBP(WEBSITE_PLANS.gold.monthly)} a month for up to ${WEBSITE_PLANS.gold.pages} pages. Each includes hosting, maintenance, updates and support, rolling monthly with no minimum term.`,
          `Bespoke websites you own outright: Essential from ${formatGBP(ONE_OFF_TIERS.essential.from)} (up to ${ONE_OFF_TIERS.essential.pageLimit} pages), Professional from ${formatGBP(ONE_OFF_TIERS.professional.from)} (up to ${ONE_OFF_TIERS.professional.pageLimit} pages) and Premium from ${formatGBP(ONE_OFF_TIERS.premium.from)} (up to ${ONE_OFF_TIERS.premium.pageLimit} pages). Optional managed hosting is ${formatGBP(CARE_PLANS.hosting.monthly)} a month.`,
          `Booking systems start at ${formatGBP(SUBSCRIPTIONS.simplify.monthly)} a month with a ${formatGBP(SUBSCRIPTIONS.simplify.setup)} setup fee, or from ${formatGBP(SCOPED_FROM.bookingSystem)} bought outright. WINJO DIGITAL is not VAT registered, so no VAT is added to any of these prices.`,
        ],
      },
      {
        heading: "What moves the price up or down",
        paragraphs: [
          "The number of pages, who writes the words, whether you need photography, and features such as online booking, payments, an online shop or links to other systems. A five-page site for a trade or a guest house costs far less than a booking platform for a transfer firm.",
          "Ask for a fixed price in writing before you commit. A good quote lists the pages, the features and what happens after launch.",
        ],
      },
      {
        heading: "The running costs people forget",
        paragraphs: [
          "A domain name is usually £10 to £20 a year. Hosting, the SSL certificate, security updates, backups and small changes all cost something each month, whether you pay a provider or spend your own time.",
          "A Google Business Profile is free, and for most Blackpool businesses it brings in as many enquiries as the website itself. Make sure whoever builds your site sets it up and links the two.",
        ],
      },
      {
        heading: "Why a local web designer helps",
        paragraphs: [
          "Blackpool and the Fylde Coast have their own rhythm: a busy summer and Illuminations season, visitors searching from their phones, and customers who look for a business by town, such as Lytham St Annes, Cleveleys or Fleetwood. A designer who knows the area builds the pages and the Google listing around how local people and visitors actually search.",
        ],
      },
      {
        heading: "Getting a price from us",
        paragraphs: [
          "Managed plans are priced on the page: choose one and your first month starts the build. To own your website outright, answer a few questions and we send a written proposal within one working day. Nothing is charged until you accept it.",
        ],
      },
    ],
  },
  {
    slug: "local-seo-google-business-profile-checklist-blackpool",
    title: "Local SEO and Google Business Profile checklist for Blackpool and Fylde Coast businesses",
    description: "A practical checklist to help Blackpool and Fylde Coast businesses show up in Google Maps and local search: your profile, photos, reviews, website and listings.",
    published: "2026-12-10",
    answer: "To show up in local Google searches across Blackpool and the Fylde Coast, verify and complete your Google Business Profile, pick accurate categories and service areas, add real photos and products, ask every happy customer for a review and reply to each one, keep your name and phone number identical everywhere, and give each service and town its own page.",
    sections: [
      {
        heading: "Your Google Business Profile",
        paragraphs: [
          "Claim and verify the profile, then fill in every field: business name exactly as it appears on your signs, the most specific primary category (“Electrician”, not “Service”), a few secondary categories, phone number, website, opening hours and a description that says what you do and where.",
          "Set service areas to the towns you really cover, such as Blackpool, Thornton-Cleveleys, Poulton-le-Fylde, Lytham St Annes, Fleetwood and Preston. Listing the whole country spreads you thinly and rarely helps a local business.",
          "Keep hours accurate, including bank holidays and any seasonal changes for the summer and the Illuminations.",
        ],
      },
      {
        heading: "Photos, products and services",
        paragraphs: [
          "Add a cover photo, your logo and at least ten real photos of your work, premises and team, then add a few more every month. Profiles with recent photos look active, and people click them.",
          "List your services and products with a short description and a price or starting price. They show on your listing and help Google match you to more searches.",
        ],
      },
      {
        heading: "Reviews",
        paragraphs: [
          "Ask every happy customer for a review, with a direct link sent the same day. Reply to every review, good or bad, within a couple of days, and mention the service naturally in your reply.",
          "Never buy reviews or offer something in return for them. It breaks Google’s rules and can get reviews removed or the profile suspended.",
        ],
      },
      {
        heading: "Your website",
        paragraphs: [
          "Put the service and the town in each page title and main heading, for example “Boiler repairs in Blackpool”. Give each main service its own page, and add a page for each area you cover when you have something genuinely local to say.",
          "Show the same business name, town and phone number as your Google profile, link to the profile from your site, and add LocalBusiness structured data so search engines and AI tools can read your details. Make sure the site is fast and easy to use on a phone.",
        ],
      },
      {
        heading: "Listings and local links",
        paragraphs: [
          "Add the same details to Bing Places, Apple Business Connect, Facebook and the main UK directories, and to local business groups and associations you belong to. Consistency matters more than quantity.",
          "Local links count: a supplier, a sponsor, a local news story or an event you took part in on the Fylde Coast.",
        ],
      },
      {
        heading: "Stay active and measure it",
        paragraphs: [
          "Post an update, an offer or recent work on your Google profile every week or two, and link your social posts back to your website. Check the profile’s performance figures and Google Search Console each month to see which searches bring people in.",
        ],
      },
      {
        heading: "How we help",
        paragraphs: [
          `Every managed website includes local SEO basics and Google Business Profile setup or optimisation at launch. Local SEO setup is also available as an add-on from ${formatGBP(ADD_ONS.localSeo.oneOff ?? 0)}, and ongoing SEO management from ${formatGBP(ADD_ONS.seoManagement.monthly ?? 0)} a month.`,
        ],
      },
    ],
  },
];

export const articleBySlug = (slug: string) => articles.find((a) => a.slug === slug);

/** Breadcrumb names for each article page. */
export const articleLabels: Record<string, string> = Object.fromEntries(
  articles.map((a) => [`/resources/${a.slug}`, a.title]),
);
