import LocalityInsights from "../../components/LocalityInsights";
import { buildMetadata } from "../../server/metadata";

export const generateMetadata = () => buildMetadata("/insights");
export default function InsightsPage() {
  return <LocalityInsights />;
}
