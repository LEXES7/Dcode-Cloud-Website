import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dcode Cloud",
    short_name: "Dcode Cloud",
    description: "Business software built and run in Sri Lanka: Payflow payroll, CRM, Procurement and custom builds.",
    start_url: "/",
    display: "browser",
    background_color: "#F5F4F1",
    theme_color: "#111317",
    icons: [
      { src: "/icon", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
