import { useContext } from "react";
import { WebsiteContext } from "../context/WebsiteContext";

export default function useWebsite() {
  const context = useContext(WebsiteContext);
  if (!context)
    throw new Error("useWebsite must be used inside WebsiteProvider.");
  return context;
}
