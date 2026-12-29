import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/articles";
import { CATEGORY_NAV } from "@/types/article";
import { siteConfig } from "@/lib/site-config";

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

  return [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...categoryUrls,
    ...articleUrls,
  ];
}
