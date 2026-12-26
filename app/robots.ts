import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/** Private pages are not listed here: crawlers must be able to read their "noindex" tag. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
