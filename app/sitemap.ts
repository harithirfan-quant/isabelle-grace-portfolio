import type { MetadataRoute } from "next";
import { site } from "@/content/portfolio";
import { blogPosts } from "@/content/blog";
import { caseStudies } from "@/content/case-studies";
import { monthToIso } from "@/lib/structured-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${site.url}/blog/${post.slug}`,
    lastModified: monthToIso(post.date) ?? now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const caseStudyEntries: MetadataRoute.Sitemap = caseStudies.map((cs) => ({
    url: `${site.url}/case-studies/${cs.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    {
      url: site.url,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    // The deeper pages that hold everything the old long homepage showed.
    ...["/projects", "/wins", "/experience"].map((path) => ({
      url: `${site.url}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    {
      url: `${site.url}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...blogEntries,
    ...caseStudyEntries,
  ];
}
