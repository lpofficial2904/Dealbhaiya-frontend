import PropertySearchAssistant from "../../components/PropertySearchAssistant";
import { buildMetadata } from "../../server/metadata";

export const generateMetadata = () => buildMetadata("/assistant");
export default function AssistantPage() {
  return <PropertySearchAssistant />;
}
