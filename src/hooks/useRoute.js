import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { registerNavigation } from "../lib";

export default function useRoute(onNavigate) {
  const router = useRouter();
  const path = usePathname();
  const query = useSearchParams().toString();

  useEffect(() => registerNavigation((url) => router.push(url)), [router]);
  useEffect(() => {
    onNavigate();
  }, [path, query, onNavigate]);

  return { path, query };
}
