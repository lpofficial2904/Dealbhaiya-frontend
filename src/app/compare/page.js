import PropertyComparison from "../../components/PropertyComparison";
import { buildMetadata } from "../../server/metadata";

export const generateMetadata = () =>
  buildMetadata("/compare", { privatePage: true });
export default function ComparePage() {
  return <PropertyComparison />;
}
