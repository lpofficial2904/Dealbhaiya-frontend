import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function useLiveUpdates() {
  const router = useRouter();
  useEffect(() => {
    if (!window.EventSource) return;
    let stream;
    let timer;
    let lastVersion;
    const connect = () => {
      if (document.hidden || stream) return;
      stream = new EventSource("/api/site/events");
      stream.addEventListener("update", (event) => {
        let version;
        try {
          version = JSON.parse(event.data).version;
        } catch {
          return;
        }
        if (!version || version === lastVersion) return;
        lastVersion = version;
        clearTimeout(timer);
        timer = setTimeout(() => {
          window.dispatchEvent(new Event("dealbhaiya-site-updated"));
          window.dispatchEvent(new Event("dealbhaiya-data-updated"));
          // Refresh server-rendered metadata, structured data and published routes too.
          router.refresh();
        }, 100);
      });
    };
    const visibility = () => {
      if (document.hidden) {
        stream?.close();
        stream = undefined;
        lastVersion = undefined;
        clearTimeout(timer);
      } else connect();
    };
    connect();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      clearTimeout(timer);
      stream?.close();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [router]);
}
