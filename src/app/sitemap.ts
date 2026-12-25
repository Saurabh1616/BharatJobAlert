import type { MetadataRoute } from "next";
import { getAllJobs } from "@/lib/jobs";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["/", "/results", "/admit-cards"].map((path) => ({ url: `${SITE_URL}${path}` })),
    ...getAllJobs().map((job) => {
      const lastModified = job.last_verified_at ?? job.first_detected_at;
      return { url: `${SITE_URL}/jobs/${encodeURIComponent(job.id)}`, ...(lastModified ? { lastModified } : {}) };
    }),
  ];
}
