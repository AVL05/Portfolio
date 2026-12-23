import type { MetadataRoute } from "next";
import { COLORS } from "@/lib/design";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Alex Vicente López: Desarrollador Web Full-Stack Junior",
    short_name: "aleviclop.dev",
    description:
      "Portfolio de Alex Vicente López, desarrollador web full-stack junior en Valencia.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: COLORS.background,
    theme_color: COLORS.background,
    lang: "es",
    icons: [
      {
        src: "/favicon.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
