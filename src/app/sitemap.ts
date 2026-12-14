import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { tools } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-08-15");
  const toolsModified = new Date("2026-12-14");
  return [
    { url: SITE_URL, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/tools`, lastModified: toolsModified, changeFrequency: "monthly", priority: 0.8 },
    ...tools.map((tool) => ({ url: `${SITE_URL}/${tool.slug}`, lastModified: toolsModified, changeFrequency: "monthly" as const, priority: 0.9 })),
    { url: `${SITE_URL}/claude-connector`, lastModified: toolsModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/how-ai-text-watermarks-work`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, lastModified, changeFrequency: "yearly", priority: 0.2 }
  ];
}
