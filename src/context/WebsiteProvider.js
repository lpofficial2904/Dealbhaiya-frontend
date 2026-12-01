import { WebsiteContext } from "./WebsiteContext";
import useMarketplace from "../hooks/useMarketplace";
import useRoute from "../hooks/useRoute";
import useSiteContent from "../hooks/useSiteContent";
import usePropertySearch from "../hooks/usePropertySearch";
import useBuyerTools from "../hooks/useBuyerTools";
import useLiveUpdates from "../hooks/useLiveUpdates";

export default function WebsiteProvider({ children, initialData }) {
  useLiveUpdates();
  const marketplace = useMarketplace(initialData);
  const buyerTools = useBuyerTools(marketplace.notify, marketplace.user?.id);
  const route = useRoute(marketplace.closeModal);
  const content = useSiteContent(initialData);
  const search = usePropertySearch(route.path, route.query);

  return (
    <WebsiteContext.Provider
      value={{ ...marketplace, ...route, ...content, ...search, ...buyerTools }}
    >
      {children}
    </WebsiteContext.Provider>
  );
}
