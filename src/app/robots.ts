import { siteUrl } from "@/lib/site";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = siteUrl;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/checkout", "/hesabim", "/api/", "/sepet", "/arama", "/siparis-takip?"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
