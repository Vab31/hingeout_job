import type { MetadataRoute } from "next";
import { jobs } from "@/data/jobs";
import { getCanonicalUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: getCanonicalUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: getCanonicalUrl("/jobs"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const jobRoutes: MetadataRoute.Sitemap = jobs.map((job) => ({
    url: getCanonicalUrl(`/jobs/${job.slug}`),
    lastModified: new Date(`${job.postedAt}T00:00:00Z`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...jobRoutes];
}
