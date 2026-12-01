import { useCallback, useEffect, useState } from "react";
import { api, navigate } from "../lib";
import { dispatchPropertySearch } from "../search";

export default function usePropertySearch(path, query = "") {
  const [homeSearch, setHomeSearch] = useState(null);
  const [lastSearch, setLastSearch] = useState(() =>
    path === "/properties"
      ? Object.fromEntries(new URLSearchParams(query))
      : {},
  );
  useEffect(() => {
    if (path === "/properties")
      setLastSearch(Object.fromEntries(new URLSearchParams(query)));
  }, [path, query]);
  const searchProperties = useCallback(
    (url) => {
      const filters = Object.fromEntries(
        new URL(url, "https://dealbhaiya.local").searchParams,
      );
      setLastSearch(filters);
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
  return { homeSearch, searchProperties, clearHomeSearch, lastSearch };
}
