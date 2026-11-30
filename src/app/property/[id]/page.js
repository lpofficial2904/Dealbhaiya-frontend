import { notFound } from "next/navigation";
import PropertyDetails from "../../../components/PropertyDetails";
import StructuredData from "../../../components/StructuredData";
import { getProperty } from "../../../server/api";
import { absoluteUrl, buildMetadata } from "../../../server/metadata";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();
  return buildMetadata(`/property/${id}`, { property });
}

export default async function PropertyPage({ params }) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();
  const url = absoluteUrl(`/property/${id}`);

  return (
    <>
      <StructuredData
        value={{
          "@context": "https://schema.org",
          "@type": "RealEstateListing",
          name: property.title,
          description: property.description,
          url,
          image: absoluteUrl(property.image),
          about: {
            "@type": property.type === "Apartment" ? "Apartment" : "Place",
            name: property.title,
            address: {
              "@type": "PostalAddress",
              addressLocality: property.city,
              addressRegion: property.state || undefined,
              addressCountry: "IN",
            },
            ...(property.bhk ? { numberOfRooms: property.bhk } : {}),
          },
          ...(!property.sample
            ? {
                offers: {
                  "@type": "Offer",
                  price: property.price,
                  priceCurrency: "INR",
                  url,
                },
              }
            : {}),
        }}
      />
      <PropertyDetails property={property} />
    </>
  );
}
