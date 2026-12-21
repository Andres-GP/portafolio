import type { MetadataRoute } from "next";
import { profile, projects } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: profile.url, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...projects.filter((p) => p.status === "live").map((p) => ({ url: `${profile.url}/work/${p.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
