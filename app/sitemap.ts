import type { MetadataRoute } from "next";
import { getSortedJobs, isJobExpired, jobs } from "@/data/jobs";
import {
  JOB_CATEGORIES,
  getAllCompaniesSummary,
  getCategorySlug,
} from "@/lib/jobs-meta";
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
    {
      url: getCanonicalUrl("/companies"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: getCanonicalUrl("/resources"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: getCanonicalUrl("/about"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65,
    },
    {
      url: getCanonicalUrl("/contact"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65,
    },
    {
      url: getCanonicalUrl("/privacy-policy"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: getCanonicalUrl("/terms"),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  const companyRoutes: MetadataRoute.Sitemap = getAllCompaniesSummary(
    getSortedJobs(),
    isJobExpired,
  ).map((company) => ({
    url: getCanonicalUrl(`/companies/${company.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = JOB_CATEGORIES.map((category) => ({
    url: getCanonicalUrl(`/categories/${getCategorySlug(category.name)}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const jobRoutes: MetadataRoute.Sitemap = jobs.map((job) => ({
    url: getCanonicalUrl(`/jobs/${job.slug}`),
    lastModified: new Date(`${job.postedAt}T00:00:00Z`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...companyRoutes,
    ...categoryRoutes,
    ...jobRoutes,
  ];
}
