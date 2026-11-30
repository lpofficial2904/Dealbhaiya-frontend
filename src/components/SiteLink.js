import { cn } from "../lib";
import Link from "next/link";
import { uiClasses } from "../tailwindClasses";

export default function SiteLink({ href = "/", children, ...props }) {
  const internal = href.startsWith("/") && !href.startsWith("//");
  return internal ? (
    <Link
      {...props}
      href={href}
      className={cn(uiClasses.linkBase, props.className)}
    >
      {children}
    </Link>
  ) : (
    <a
      {...props}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(uiClasses.linkBase, props.className)}
    >
      {children}
    </a>
  );
}
