import { NextResponse } from "next/server";

export async function proxy(request) {
  const source = new URL(request.url);
  // These endpoints belong to this Next.js app, rather than the backend.
  if (["/api/runtime", "/api/pdf-worker"].includes(source.pathname))
    return NextResponse.next();
  if (
    source.pathname.startsWith("/uploads/") &&
    !["GET", "HEAD"].includes(request.method)
  ) {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD" },
    });
  }
  if (/^\/api\/admin(?:\/|$)/i.test(source.pathname))
    return Response.json({ error: "API endpoint not found." }, { status: 404 });
  const target = new URL(
    source.pathname + source.search,
    process.env.API_ORIGIN || "https://api.dealbhaiya.com",
  );
  const headers = new Headers(request.headers);
  for (const name of ["host", "connection", "content-length"])
    headers.delete(name);

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
      duplex: "half",
      redirect: "manual",
      cache: "no-store",
      signal: request.signal,
    });
    const responseHeaders = new Headers(upstream.headers);
    // fetch decodes compressed bodies; do not forward their original length/encoding.
    for (const name of [
      "connection",
      "transfer-encoding",
      "content-encoding",
      "content-length",
    ])
      responseHeaders.delete(name);
    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { error: "The API is temporarily unavailable. Please retry." },
      { status: 503 },
    );
  }
}

export const config = { matcher: ["/api/:path*", "/uploads/:path*"] };
