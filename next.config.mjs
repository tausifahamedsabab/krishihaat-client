/**
 * The API is proxied through this Next.js app so browsers can use same-origin
 * `/api/...` requests (no CORS, first-party cookies). SERVER_URL is the public
 * origin of the Express API; it is a server-side variable, never exposed to
 * the browser bundle. NEXT_PUBLIC_API_URL is only a local-dev fallback.
 */
function resolveServerUrl() {
  const configured = (process.env.SERVER_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "").trim();
  return (configured || "http://localhost:5000").replace(/\/+$/, "");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Trusted production image hosts only. ImgBB (server upload provider) serves
    // uploaded images from i.ibb.co. Local /public images are unaffected.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ibb.co",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${resolveServerUrl()}/api/:path*` }];
  },
};

export default nextConfig;
