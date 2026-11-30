import type { NextConfig } from "next";

// Security headers on every response. (HTTPS-only is enforced by Vercel on its domains.)
const securityHeaders = [
  // Nobody can show the site inside a frame on another site (clickjacking).
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  // Browsers must not guess file types.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only our domain, not full page addresses.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Only the voice prototype may ask for the microphone; nothing uses the camera or location.
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self), payment=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
