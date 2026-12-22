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
};

export default nextConfig;
