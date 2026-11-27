import type { MetadataRoute } from "next";
import { config } from "@/lib/config";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = config.siteUrl;
  const pages = ["", "/bikes", "/routes", "/calculator", "/about", "/contact", "/faq", "/terms", "/privacy", "/cancellation"];
  return pages.map((p) => ({ url: `${base}${p}`, lastModified: new Date(), changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
}
