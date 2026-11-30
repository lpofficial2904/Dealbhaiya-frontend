import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { readViewedHistory, saveViewedHistory } from "../viewHistory";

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

export default function useBuyerTools(notify, accountId = null) {
  const [compareIds, setCompareIds] = useState([]);
  const [history, setHistory] = useState(null);
  const currentHistory = useRef(null);
  const viewedHistory = history?.accountId === accountId ? history.entries : [];
  const viewedIds = viewedHistory.map((entry) => entry.propertyId);
  useEffect(() => {
    startTransition(() => {
      setCompareIds(readIds("dealbhaiya-compare", 3));
    });
  }, []);
  useEffect(() => {
    const entries =
      currentHistory.current?.accountId === accountId
        ? currentHistory.current.entries
        : readViewedHistory(accountId);
    currentHistory.current = { accountId, entries };
    startTransition(() => setHistory({ accountId, entries }));
  }, [accountId]);
  const rememberProperty = useCallback(
    (id) => {
      const previous =
        currentHistory.current?.accountId === accountId
          ? currentHistory.current.entries
          : readViewedHistory(accountId);
      const entries = [
        { propertyId: id, createdAt: new Date().toISOString() },
        ...previous.filter((entry) => entry.propertyId !== id),
      ].slice(0, 12);
      const next = { accountId, entries };
      currentHistory.current = next;
      saveViewedHistory(accountId, entries);
      setHistory(next);
    },
    [accountId],
  );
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
    viewedHistory,
    rememberProperty,
  };
}
