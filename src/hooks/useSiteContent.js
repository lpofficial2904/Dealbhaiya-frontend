import { startTransition, useCallback, useEffect, useState } from "react";
import { api } from "../lib";

export default function useSiteContent(initialData) {
  const [site, setSite] = useState(initialData?.site || null);
  const [siteError, setSiteError] = useState("");
  const [siteRevision, setSiteRevision] = useState(initialData?.revision || 0);
  const refreshSite = useCallback(async () => {
    try {
      const data = await api("/site");
      if (!data.site?.brand || !data.site?.home || !data.site?.catalogs)
        throw new Error("Website content is unavailable.");
      setSite(data.site);
      setSiteRevision(data.revision);
      setSiteError("");
    } catch (error) {
      setSiteError(error.message);
    }
  }, []);
  useEffect(() => {
    startTransition(refreshSite);
    const update = () => {
      if (!document.hidden) refreshSite();
    };
    window.addEventListener("focus", update);
    window.addEventListener("dealbhaiya-site-updated", update);
    const timer = setInterval(update, 30000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", update);
      window.removeEventListener("dealbhaiya-site-updated", update);
    };
  }, [refreshSite]);
  return { site, siteError, siteRevision, refreshSite };
}
