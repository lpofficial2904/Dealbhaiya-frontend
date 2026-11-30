import HomePage from "../components/HomePage";
import StructuredData from "../components/StructuredData";
import { readApi } from "../server/api";
import { buildMetadata, siteOrigin, absoluteUrl } from "../server/metadata";

export const generateMetadata = () => buildMetadata("/");

export default async function HomeRoute() {
  const { site } = await readApi("/site");
  return (
    <>
      <StructuredData
        value={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.brand.name,
          url: siteOrigin,
          description: site.seo.description,
          publisher: {
            "@type": "Organization",
            name: site.brand.name,
            logo: absoluteUrl(site.brand.logoUrl || "/websitemianlogo.png"),
          },
        }}
      />
      <HomePage />
    </>
  );
}
