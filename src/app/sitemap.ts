import type { MetadataRoute } from "next";
import { publicRoutes, routeUpdated, SITE_UPDATED } from "@/lib/routes";
import { siteUrl } from "@/lib/site";
import { articles } from "@/lib/articles";

// Absolute URLs need a confirmed domain; until NEXT_PUBLIC_SITE_URL is set the sitemap is empty.
// Every URL is written the same way as the canonical links: the bare origin for the homepage, no trailing slashes.
export default function sitemap(): MetadataRoute.Sitemap {
  const url = siteUrl();
  if (!url) return [];
  const pages = publicRoutes.map((path) => ({
    url: `${url}${path === "/" ? "" : path}`,
    lastModified: routeUpdated[path] ?? SITE_UPDATED,
  }));
  const posts = articles.map((a) => ({ url: `${url}/resources/${a.slug}`, lastModified: a.updated ?? a.published }));
  return [...pages, ...posts];
}
