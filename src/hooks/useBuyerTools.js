import { startTransition, useCallback, useEffect, useState } from "react";

function readIds(key, limit) {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(ids)
      ? [...new Set(ids.filter((id) => typeof id === "string"))].slice(0, limit)
      : [];
  } catch {
    return [];
  }
}

export default function useBuyerTools(notify) {
  const [compareIds, setCompareIds] = useState([]);
  const [viewedIds, setViewedIds] = useState([]);
  useEffect(() => {
    startTransition(() => {
      setCompareIds(readIds("dealbhaiya-compare", 3));
      setViewedIds(readIds("dealbhaiya-viewed", 12));
    });
  }, []);
  const rememberProperty = useCallback((id) => {
    setViewedIds((current) => {
      const next = [id, ...current.filter((v) => v !== id)].slice(0, 12);
      try {
        localStorage.setItem("dealbhaiya-viewed", JSON.stringify(next));
      } catch {
        /* Browser storage may be unavailable; keep the in-memory selection. */
      }
      return next;
    });
  }, []);
  function toggleCompare(id) {
    if (!compareIds.includes(id) && compareIds.length >= 3) {
      notify("Compare up to 3 properties. Remove one to add another.");
      return;
    }
    const next = compareIds.includes(id)
      ? compareIds.filter((v) => v !== id)
      : [...compareIds, id];
    setCompareIds(next);
    try {
      localStorage.setItem("dealbhaiya-compare", JSON.stringify(next));
    } catch {
      /* Browser storage may be unavailable; keep the in-memory selection. */
    }
  }
  function clearCompare() {
    setCompareIds([]);
    try {
      localStorage.removeItem("dealbhaiya-compare");
    } catch {
      /* Browser storage may be unavailable; keep the in-memory selection. */
    }
  }
  return {
    compareIds,
    toggleCompare,
    clearCompare,
    viewedIds,
    rememberProperty,
  };
}
