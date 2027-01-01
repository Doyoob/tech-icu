import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/articles";
import { CATEGORY_NAV } from "@/types/article";
import { siteConfig } from "@/lib/site-config";

const STATIC_INFO_PATHS = [
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/disclaimer",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();

  const articleUrls: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${siteConfig.url}/articles/${article.slug}`,
    lastModified: new Date(article.publishedAt),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const categoryUrls: MetadataRoute.Sitemap = CATEGORY_NAV.map((item) => ({
    url: `${siteConfig.url}/category/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const staticInfoUrls: MetadataRoute.Sitemap = STATIC_INFO_PATHS.map((p) => ({
    url: `${siteConfig.url}${p}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.4,
  }));

  return [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...categoryUrls,
    ...staticInfoUrls,
    ...articleUrls,
  ];
}
