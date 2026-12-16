import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    // /dashboard is the conventional entry point; the overview page is the dashboard home.
    return [{ source: "/dashboard", destination: "/overview", permanent: false }];
  },
};

export default nextConfig;
