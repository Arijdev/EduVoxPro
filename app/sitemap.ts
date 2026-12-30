import type { MetadataRoute } from "next";
import { TRACKS } from "@/data/curriculum";
import { CAREER_ROLES } from "@/data/careers";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.eduvoxpro.in";
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/about`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/courses`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/services`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/careers`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified, changeFrequency: "monthly", priority: 0.6 },
  ];

  const trackRoutes: MetadataRoute.Sitemap = TRACKS.map((track) => ({
    url: `${baseUrl}/learn/${track.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const careerRoutes: MetadataRoute.Sitemap = CAREER_ROLES.map((role) => ({
    url: `${baseUrl}/careers/${role.id}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...trackRoutes, ...careerRoutes];
}

