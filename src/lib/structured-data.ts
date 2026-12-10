import { CARE_PLANS, ONE_OFF_TIERS, REFRESH, WEBSITE_PLANS } from "@/lib/pricing";
import { contactPhoneE164, local, site, socialProfiles } from "@/lib/site";

/**
 * The business, described for search engines using what the site itself shows: name, description, the town in the
 * footer, the areas served, the business number behind the "Call us" button, and the published starting prices. No
 * street address, ratings or reviews are included.
 */
/** Offer text for search engines. It avoids the word "review", which would look like a rating we don't publish. */
function planOfferDescription(id: "bronze" | "silver" | "gold"): string {
  if (id === "bronze") {
    return `${WEBSITE_PLANS.bronze.summary} Includes a quote form, WhatsApp and click-to-call, testimonials the client supplies, opening hours and areas covered, local SEO basics, and Google Business Profile setup at launch.`;
  }
  if (id === "silver") return WEBSITE_PLANS.silver.summary;
  return "Everything in Plus, with advanced search and technical work and more time for changes each month.";
}

/** The address to town level, the same everywhere it appears. */
export const businessAddress = {
  "@type": "PostalAddress",
  addressLocality: local.town,
  addressRegion: local.region,
  addressCountry: local.country,
} as const;

/** The towns and areas served as schema.org places, then the rest of the UK. */
export function areaServed() {
  return [
    ...local.areasServed.map((name) =>
      name === "Lancashire" ? { "@type": "AdministrativeArea", name } : { "@type": "City", name },
    ),
    { "@type": "Country", name: "United Kingdom" },
  ];
}

const sameAs = () => socialProfiles.map((p) => p.href);

export function businessSchema(baseUrl: string) {
  const url = baseUrl.replace(/\/+$/, "");
  const business = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${url}/#business`,
    name: site.name,
    description: site.description,
    url,
    logo: `${url}/icon.png`,
    image: `${url}/opengraph-image.png`,
    ...(contactPhoneE164 && { telephone: contactPhoneE164 }),
    address: businessAddress,
    geo: { "@type": "GeoCoordinates", latitude: local.geo.latitude, longitude: local.geo.longitude },
    areaServed: areaServed(),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: local.openingHours.days.map((d) => `https://schema.org/${d}`),
        opens: local.openingHours.opens,
        closes: local.openingHours.closes,
      },
    ],
    sameAs: sameAs(),
    founder: { "@id": `${url}/about#founder` },
    priceRange: `From £${WEBSITE_PLANS.bronze.monthly} a month`,
    knowsAbout: [
      "Managed websites",
      "Bespoke web design",
      "Website hosting and maintenance",
      "Web design in Blackpool and the Fylde Coast",
      "Search engine optimisation",
      "Local SEO and Google Business Profile optimisation",
      "Answer engine optimisation",
      "Booking system development",
      "Custom software development",
    ],
    makesOffer: [
      ...(["bronze", "silver", "gold"] as const).map((id) => ({
        "@type": "Offer",
        name: `${WEBSITE_PLANS[id].name} managed website subscription`,
        description: planOfferDescription(id),
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: WEBSITE_PLANS[id].monthly,
          priceCurrency: "GBP",
          unitText: "MONTH",
        },
      })),
      { "@type": "Offer", name: "Booking system development" },
      { "@type": "Offer", name: "Custom software and app development" },
      ...(["essential", "professional", "premium"] as const).map((id) => ({
        "@type": "Offer",
        name: `${ONE_OFF_TIERS[id].name} bespoke website, bought outright`,
        description: `${ONE_OFF_TIERS[id].summary} Up to ${ONE_OFF_TIERS[id].pageLimit} pages.`,
        priceSpecification: { "@type": "PriceSpecification", price: ONE_OFF_TIERS[id].from, minPrice: ONE_OFF_TIERS[id].from, priceCurrency: "GBP" },
      })),
      {
        "@type": "Offer",
        name: "Managed hosting",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: CARE_PLANS.hosting.monthly,
          priceCurrency: "GBP",
          unitText: "MONTH",
        },
      },
    ],
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${url}/#website`,
    name: site.name,
    url,
    publisher: { "@id": `${url}/#business` },
  };
  return [business, website] as const;
}

/** The questions page as FAQPage data, so search and answer engines can quote each answer with its question. */
export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export type ServicePage =
  | "managed-websites"
  | "website-projects"
  | "booking-software"
  | "booking-software/dispatch"
  | "app-development"
  | "winjo-refresh"
  | "web-design-blackpool"
  | "web-design-fylde-coast";

const monthlyOffer = (name: string, price: number, description?: string) => ({
  "@type": "Offer",
  name,
  ...(description && { description }),
  priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "GBP", unitText: "MONTH" },
});

const fromOffer = (name: string, from: number, description?: string) => ({
  "@type": "Offer",
  name,
  ...(description && { description }),
  priceSpecification: { "@type": "PriceSpecification", price: from, minPrice: from, priceCurrency: "GBP" },
});

/**
 * One service page, described for search engines with the prices the site publishes for it. Each is tied to the
 * business on the home page by its @id. Booking systems and software are quoted per project, so they carry no price,
 * as on the home page. WINJO Refresh has no price of its own: it lists the plans that include it.
 */
export function serviceSchema(baseUrl: string, page: ServicePage) {
  const url = baseUrl.replace(/\/+$/, "");
  const plans = (ids: readonly ("bronze" | "silver" | "gold")[]) =>
    ids.map((id) => monthlyOffer(`${WEBSITE_PLANS[id].name} managed website subscription`, WEBSITE_PLANS[id].monthly, planOfferDescription(id)));
  const services: Record<ServicePage, { name: string; serviceType: string; description: string; offers: object[] }> = {
    "managed-websites": {
      name: "Managed websites",
      serviceType: "Managed website design, hosting and maintenance",
      description: "A website built on a sector design and tailored to the business, then hosted, maintained and updated for one monthly payment, with no minimum term.",
      offers: plans(["bronze", "silver", "gold"]),
    },
    "website-projects": {
      name: "Bespoke website design",
      serviceType: "Website design and build",
      description: "A bespoke website paid for up front and owned by the customer on full payment, with optional hosting and care.",
      offers: (["essential", "professional", "premium"] as const).map((id) =>
        fromOffer(`${ONE_OFF_TIERS[id].name} bespoke website, bought outright`, ONE_OFF_TIERS[id].from, `${ONE_OFF_TIERS[id].summary} Up to ${ONE_OFF_TIERS[id].pageLimit} pages.`),
      ),
    },
    "booking-software": {
      name: "Booking system development",
      serviceType: "Booking software development",
      description: "A bespoke booking system with payments, the customer's branding and an operator app.",
      offers: [],
    },
    "booking-software/dispatch": {
      name: "Winjo Dispatch",
      serviceType: "Booking and dispatch software for transfer and private hire firms",
      description: "A website, online booking system and operator app for transfer and private hire firms, with payments through Stripe.",
      offers: [fromOffer("Winjo Dispatch launch offer", 999, "£999 upfront for the first five operators, with the first month of hosting and Stripe set-up free.")],
    },
    "web-design-blackpool": {
      name: "Web design in Blackpool",
      serviceType: "Web design",
      description: "Managed and bespoke websites for Blackpool businesses, designed, hosted and looked after from Thornton-Cleveleys.",
      offers: [
        ...plans(["bronze", "silver", "gold"]),
        fromOffer(`${ONE_OFF_TIERS.essential.name} bespoke website, bought outright`, ONE_OFF_TIERS.essential.from),
      ],
    },
    "web-design-fylde-coast": {
      name: "Web design on the Fylde Coast",
      serviceType: "Web design",
      description: "Managed and bespoke websites for businesses in Lytham St Annes, Fleetwood, Cleveleys, Poulton-le-Fylde and across the Fylde Coast.",
      offers: [
        ...plans(["bronze", "silver", "gold"]),
        fromOffer(`${ONE_OFF_TIERS.essential.name} bespoke website, bought outright`, ONE_OFF_TIERS.essential.from),
      ],
    },
    "app-development": {
      name: "Custom software and app development",
      serviceType: "Custom software development",
      description: "Web and mobile apps, customer portals, platforms, internal tools and integrations, built around the way a business operates.",
      offers: [],
    },
    "winjo-refresh": {
      name: "WINJO Refresh",
      serviceType: "Website redesign",
      description: `A planned website design and experience refresh every ${REFRESH.everyMonths} months, included in every managed website plan.`,
      offers: plans(["bronze", "silver", "gold"]),
    },
  };
  const service = services[page];
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}/${page}#service`,
    name: service.name,
    serviceType: service.serviceType,
    description: service.description,
    url: `${url}/${page}`,
    provider: { "@id": `${url}/#business` },
    areaServed: areaServed(),
    ...(service.offers.length > 0 && { offers: service.offers }),
  };
}

/**
 * The company and its founder, for the about page. The Organization is the business on the home page seen as a
 * company; the Person is the founder named on the about page.
 */
export function organizationSchema(baseUrl: string) {
  const url = baseUrl.replace(/\/+$/, "");
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${url}/#organization`,
    name: site.name,
    url,
    logo: `${url}/icon.png`,
    description: site.description,
    address: businessAddress,
    areaServed: areaServed(),
    ...(contactPhoneE164 && {
      contactPoint: { "@type": "ContactPoint", telephone: contactPhoneE164, contactType: "customer service", areaServed: "GB", availableLanguage: "en-GB" },
    }),
    founder: { "@id": `${url}/about#founder` },
    sameAs: sameAs(),
  };
  const founder = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${url}/about#founder`,
    name: local.founder.name,
    jobTitle: local.founder.jobTitle,
    url: `${url}/about`,
    worksFor: { "@id": `${url}/#organization` },
    homeLocation: { "@type": "Place", name: `${local.town}, ${local.region}` },
    knowsAbout: ["Web design", "Local SEO", "Booking system development", "Custom software development"],
  };
  return [organization, founder] as const;
}

/** A plain web page (legal pages and the like), tied to the website and the business. */
export function webPageSchema(baseUrl: string, path: string, name: string, description: string) {
  const url = baseUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}${path}#webpage`,
    url: `${url}${path}`,
    name,
    description,
    inLanguage: "en-GB",
    isPartOf: { "@id": `${url}/#website` },
    publisher: { "@id": `${url}/#business` },
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so text can never close the tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
