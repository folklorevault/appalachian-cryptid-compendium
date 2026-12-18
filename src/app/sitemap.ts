import type { MetadataRoute } from "next";
import {
  fetchCryptidSlugsWithDates,
  fetchAnomalySlugsWithDates,
  fetchBulletinSlugsWithDates,
  fetchEventSlugsWithDates,
  fetchStandingFileSlugsWithDates,
} from "@/lib/sanity/fetchers";
import { ASSESSMENT_PATH, RESULT_SLUGS, resultPath } from "@/data/assessment";

const BASE_URL = "https://appalachiancryptid.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cryptids, anomalies, bulletins, events, standingFiles] = await Promise.all([
    fetchCryptidSlugsWithDates(),
    fetchAnomalySlugsWithDates(),
    fetchBulletinSlugsWithDates(),
    fetchEventSlugsWithDates(),
    fetchStandingFileSlugsWithDates(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/anomalies`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/bulletins`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/events`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/map`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/shop`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/report`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const cryptidPages: MetadataRoute.Sitemap = cryptids.map((c) => ({
    url: `${BASE_URL}/cryptid/${c.slug}`,
    lastModified: new Date(c._updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const anomalyPages: MetadataRoute.Sitemap = anomalies.map((a) => ({
    url: `${BASE_URL}/anomaly/${a.slug}`,
    lastModified: new Date(a._updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const bulletinPages: MetadataRoute.Sitemap = bulletins.map((b) => ({
    url: `${BASE_URL}/bulletin/${b.slug}`,
    lastModified: new Date(b._updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const eventPages: MetadataRoute.Sitemap = events.map((e) => ({
    url: `${BASE_URL}/events/${e.slug}`,
    lastModified: new Date(e._updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // Open standing files only (in-preparation ones have no page); lastmod is
  // the file's own "Rev." date.
  const standingFilePages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/standing-files`,
      lastModified: standingFiles.length
        ? new Date(standingFiles.map((f) => f._updatedAt).sort().at(-1)!)
        : new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...standingFiles.map((f) => ({
      url: `${BASE_URL}/standing-files/${f.slug}`,
      lastModified: new Date(f._updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];

  // Form ACD-41 quiz and its shareable result pages. Form ACD-27B is unlisted on purpose.
  const assessmentPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}${ASSESSMENT_PATH}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...RESULT_SLUGS.map((slug) => ({
      url: `${BASE_URL}${resultPath(slug)}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];

  return [
    ...staticPages,
    ...standingFilePages,
    ...assessmentPages,
    ...cryptidPages,
    ...anomalyPages,
    ...bulletinPages,
    ...eventPages,
  ];
}
