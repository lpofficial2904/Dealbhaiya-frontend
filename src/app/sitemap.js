import { getWebsiteData } from "../server/api";
import { absoluteUrl } from "../server/metadata";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const { site, properties } = await getWebsiteData();
  if (!site.seo.indexable) return [];
  const routes = [
    "/",
    "/properties",
    ...Object.keys(site.pages).map((slug) => `/${slug}`),
  ].filter((route) => site.seo.pages[route]?.indexable !== false);
  return [
    ...routes.map((route) => ({ url: absoluteUrl(route) })),
    ...properties.map((property) => ({
      url: absoluteUrl(`/property/${property.id}`),
    })),
  ];
}
