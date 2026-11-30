import { createHash } from "node:crypto";
import path from "node:path";

export function projectIdentity(directory) {
  const normalized = path.resolve(directory).toLowerCase();
  return createHash("sha256").update(normalized).digest("hex").slice(0, 16);
}
