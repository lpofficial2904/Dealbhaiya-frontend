import { useEffect, useState } from "react";

export default function useToast() {
  const [toast, notify] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => notify(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  return { toast, notify };
}
