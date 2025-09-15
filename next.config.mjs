/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      "pahadiphere.com",
      "images.pexels.com",
      "localhost",
      "15.207.109.170",
    ],
  },
  experimental: {
    serverActions: {
      allowedOrigins: [
        "admin.pahadiphere.com",
        "localhost:5173",
        "https://admin.pahadiphere.com",
        "http://localhost:3000",
        "http://15.207.109.170",
      ],
    },
  },
};

export default nextConfig;
