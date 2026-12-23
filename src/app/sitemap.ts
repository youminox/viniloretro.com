import type { MetadataRoute } from "next";
import { getAllPosts, getAllCategories, SITE_URL } from "@/lib/data";

function parsePostDate(dateStr?: string): Date {
  if (!dateStr) return new Date("2026-11-04T00:00:00Z");
  const iso = dateStr.includes("T")
    ? dateStr
    : `${dateStr.replace(" ", "T")}Z`;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime())
    ? new Date("2026-11-04T00:00:00Z")
    : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const indexablePosts = getAllPosts().filter((p) => !p.noindex);
  const categories = getAllCategories();

  const latestByCategory = new Map<string, Date>();
  let siteLatest = new Date("2026-11-04T00:00:00Z");

  for (const post of indexablePosts) {
    const d = parsePostDate(post.modified || post.date);
    if (d > siteLatest) siteLatest = d;
    const prev = latestByCategory.get(post.category);
    if (!prev || d > prev) {
      latestByCategory.set(post.category, d);
    }
  }

  const staticLastMod = new Date("2026-11-04T00:00:00Z");

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: siteLatest,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/hola-hablamos/`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/mapa-del-sitio/`,
      lastModified: siteLatest,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/politica-privacidad/`,
      lastModified: staticLastMod,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/politica-de-cookies/`,
      lastModified: staticLastMod,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/aviso-legal/`,
      lastModified: staticLastMod,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${SITE_URL}/${cat.slug}/`,
    lastModified: latestByCategory.get(cat.slug) || siteLatest,
    changeFrequency: "weekly",
    priority:
      cat.slug === "resenas" || cat.slug === "curiosidades" ? 0.9 : 0.85,
  }));

  const postPages: MetadataRoute.Sitemap = indexablePosts.map((post) => ({
    url: `${SITE_URL}/${post.category}/${post.slug}/`,
    lastModified: parsePostDate(post.modified || post.date),
    changeFrequency: "monthly",
    priority: post.isTopSeo ? 0.95 : 0.8,
  }));

  return [...staticPages, ...categoryPages, ...postPages];
}
