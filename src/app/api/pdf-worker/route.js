import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

export const runtime = "nodejs";
const require = createRequire(import.meta.url);

export async function GET() {
  const bytes = await readFile(
    require.resolve("pdfjs-dist/build/pdf.worker.min.mjs"),
  );
  return new Response(bytes, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
