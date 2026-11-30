import { PropertyListingsPage } from "../../components/PropertyListings";
import { buildMetadata } from "../../server/metadata";

export const generateMetadata = () =>
  buildMetadata("/saved", { privatePage: true });

export default function SavedPage() {
  return <PropertyListingsPage savedOnly />;
}
