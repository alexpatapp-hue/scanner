/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Puppeteer / @sparticuz/chromium and @react-pdf/renderer must not be
  // bundled by the server compiler — they load native/binary assets at
  // runtime and break when webpack tries to inline them.
  experimental: {
    serverComponentsExternalPackages: [
      "puppeteer-core",
      "@sparticuz/chromium",
      "axe-core",
      "@react-pdf/renderer",
    ],
    // Force the Chromium binary + its shared libraries into the serverless
    // function bundle. Next's automatic file tracing does not follow the
    // runtime path @sparticuz/chromium uses to unpack its brotli-compressed
    // binary, so without this the scan route deploys without a browser and
    // fails to launch on Vercel (works locally because it uses system Chrome).
    outputFileTracingIncludes: {
      "/api/scan": ["./node_modules/@sparticuz/chromium/**"],
    },
  },
};

export default nextConfig;
