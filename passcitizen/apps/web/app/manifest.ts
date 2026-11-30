import type { MetadataRoute } from "next";
import { SITE } from "../lib/site.ts";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0f2d57",
    theme_color: "#0f2d57",
    icons: [{ src: "/icon.png", sizes: "256x256", type: "image/png" }],
  };
}
