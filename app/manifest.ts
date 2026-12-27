import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";

export const dynamic = "force-static";

/** Web app manifest (`/manifest.webmanifest`), from the existing name, description and brand icon. */
export default function manifest(): MetadataRoute.Manifest {
  const { doctor } = getContent().site;
  return {
    name: doctor.name.en,
    short_name: doctor.name.en,
    description: doctor.description.en,
    start_url: "/",
    display: "standalone",
    background_color: "#eaf7f8",
    theme_color: "#eaf7f8",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
