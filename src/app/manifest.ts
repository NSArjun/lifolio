import type { MetadataRoute } from "next";
import { TAGLINE } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lifolio",
    short_name: "Lifolio",
    description: TAGLINE,
    start_url: "/",
    display: "standalone",
    background_color: "#FBF5E6",
    theme_color: "#FBF5E6",
    orientation: "portrait-primary",
    categories: ["productivity", "lifestyle", "health"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
