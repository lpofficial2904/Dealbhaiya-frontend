import AccountDashboard from "../../components/AccountDashboard";
import { buildMetadata } from "../../server/metadata";

export const generateMetadata = () =>
  buildMetadata("/account", { privatePage: true });

export default function AccountPage() {
  return <AccountDashboard />;
}
