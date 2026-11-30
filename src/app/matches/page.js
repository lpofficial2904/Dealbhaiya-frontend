import PropertyMatchmaker from "../../components/PropertyMatchmaker";
import { buildMetadata } from "../../server/metadata";

export const generateMetadata = () =>
  buildMetadata("/matches", { privatePage: true });
export default function MatchesPage() {
  return <PropertyMatchmaker />;
}
