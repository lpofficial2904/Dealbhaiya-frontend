import { projectIdentity } from "../../../../scripts/runtime-identity.mjs";

export const dynamic = "force-dynamic";

// Used by local startup commands to recognize this project's Next server.
export function GET() {
  return Response.json(
    {
      application: "dealbhaiya-next",
      project: projectIdentity(process.cwd()),
      mode: process.env.NODE_ENV,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
