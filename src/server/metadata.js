import "server-only";
import { readApi } from "./api";
import { areaLabel } from "../propertyArea";

export const siteOrigin = process.env.SITE_URL || "http://localhost:5173";
export const absoluteUrl = (value) => new URL(value, siteOrigin).href;

export async function buildMetadata(
  pathname,
  { property, privatePage = false, filtered = false } = {},
) {
  const { site } = await readApi("/site");
  const page = site.pages[pathname.slice(1)];
  const specific = site.seo.pages[pathname] || {};
  const titles = {
    "/": site.seo.defaultTitle,
    "/properties": `Properties across ${site.brand.serviceArea} | ${site.brand.name}`,
    "/account": `My Account | ${site.brand.name}`,
    "/saved": `Saved Properties | ${site.brand.name}`,
    "/compare": `Compare Properties | ${site.brand.name}`,
    "/matches": `Your Property Matches | ${site.brand.name}`,
    "/assistant": `Hindi & English Property Search Assistant | ${site.brand.name}`,
    "/insights": `Locality Prices & Reviews | ${site.brand.name}`,
  };
  const title =
    specific.title ||
    (property
      ? `${property.title} in ${property.locality}, ${property.city} | ${site.brand.name}`
      : page
        ? `${page.title} | ${site.brand.name}`
        : titles[pathname] || site.seo.defaultTitle);
  const description =
    specific.description ||
    (property
      ? `${property.type} in ${property.locality}, ${property.city}. ${areaLabel(property)}. ${property.description.slice(0, 100)}`
      : page?.intro || site.seo.description);
  const image = absoluteUrl(
    property?.image ||
      site.seo.socialImage ||
      site.brand.logoUrl ||
      "/websitemianlogo.png",
  );
  const url = absoluteUrl(pathname);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: {
      index:
        site.seo.indexable &&
        specific.indexable !== false &&
        !privatePage &&
        !filtered,
      follow: true,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.brand.name,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    icons: {
      icon: site.brand.logoUrl || "/websitemianlogo.png",
      apple: site.brand.logoUrl || "/websitemianlogo.png",
    },
  };
}
