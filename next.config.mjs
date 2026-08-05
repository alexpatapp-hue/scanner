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
  },
};

export default nextConfig;
