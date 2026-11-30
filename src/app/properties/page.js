import { PropertyListingsPage } from "../../components/PropertyListings";
import { buildMetadata } from "../../server/metadata";

export async function generateMetadata({ searchParams }) {
  const filters = await searchParams;
  return buildMetadata("/properties", {
    filtered: Object.keys(filters).length > 0,
  });
}

export default function PropertiesPage() {
  return <PropertyListingsPage />;
}
