/** Every public page, used by the sitemap. Keep in sync when adding pages. */
export const publicRoutes = [
  "/",
  "/managed-websites",
  "/pricing",
  "/winjo-refresh",
  "/work",
  "/about",
  "/website-projects",
  "/build/project",
  "/build/hosting",
  "/contact",
  "/faq",
  "/booking-software",
  "/booking-software/dispatch",
  "/app-development",
  "/privacy",
  "/terms",
  "/dpa",
  "/cookies",
  "/resources",
  "/web-design-blackpool",
  "/web-design-fylde-coast",
] as const;

/** The date the site's pages were last reviewed, used for the sitemap's lastmod where a page has no date of its own. */
export const SITE_UPDATED = "2026-12-10";

/** Pages updated on a different date to SITE_UPDATED. Keep in step when a page changes. */
export const routeUpdated: Partial<Record<(typeof publicRoutes)[number], string>> = {};
