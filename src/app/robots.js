import { readApi } from "../server/api";
import { absoluteUrl } from "../server/metadata";

export const dynamic = "force-dynamic";

export default async function robots() {
  const { site } = await readApi("/site");
  return {
    rules: {
      userAgent: "*",
      allow: site.seo.indexable ? "/" : undefined,
      disallow: site.seo.indexable
        ? ["/api/", "/admin", "/account", "/saved"]
        : "/",
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
