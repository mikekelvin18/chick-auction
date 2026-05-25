import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "xbmvefhwizerbizhxmnv.supabase.co",
      },
    ],
  },
};

export default nextConfig;
