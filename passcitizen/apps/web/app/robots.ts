import type { MetadataRoute } from "next";
import { SITE } from "../lib/site.ts";

export const dynamic = "force-static";

// Search engines and AI assistants are welcome on the public pages (that is how people find us);
// the API is not content, so it is excluded.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
