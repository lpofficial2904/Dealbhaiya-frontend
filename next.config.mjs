export default {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/pdf-worker": ["./node_modules/pdfjs-dist/build/pdf.worker.min.mjs"],
  },
  poweredByHeader: false,
  experimental: { proxyClientMaxBodySize: "12mb" },
  // Resolve metadata and missing records before sending the HTTP response.
  htmlLimitedBots: /.*/,
  async redirects() {
    const adminOrigin = process.env.ADMIN_URL || "http://localhost:5174";
    return [
      {
        source: "/admin/:path*",
        destination: `${adminOrigin}/admin/:path*`,
        permanent: false,
      },
    ];
  },
};
