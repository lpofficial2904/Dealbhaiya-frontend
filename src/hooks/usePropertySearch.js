import { useCallback, useState } from "react";
import { api, navigate } from "../lib";
import { dispatchPropertySearch } from "../search";

export default function usePropertySearch(path) {
  const [homeSearch, setHomeSearch] = useState(null);
  const searchProperties = useCallback(
    (url) => {
      const filters = Object.fromEntries(
        new URL(url, "https://dealbhaiya.local").searchParams,
      );
      if (filters.nearby !== "true")
        api("/market/searches", {
          method: "POST",
          body: JSON.stringify({ filters }),
        }).catch(() => {});
      dispatchPropertySearch(path, url, {
        showInline: (request) =>
          setHomeSearch((previous) => ({
            ...request,
            id: (previous?.id || 0) + 1,
          })),
        navigate,
      });
    },
    [path],
  );
  const clearHomeSearch = useCallback(() => setHomeSearch(null), []);
  return { homeSearch, searchProperties, clearHomeSearch };
}
