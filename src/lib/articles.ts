import fs from "node:fs";
import path from "node:path";
import type {
  ArticleSummary,
  NewsArticle,
  NewsCategory,
} from "@/types/article";

const ARTICLES_DIR = path.join(process.cwd(), "data", "articles");

export function getAllArticles(): NewsArticle[] {
  if (!fs.existsSync(ARTICLES_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith(".json"));

  const articles: NewsArticle[] = [];
  for (const file of files) {
    try {
      const raw = fs
        .readFileSync(path.join(ARTICLES_DIR, file), "utf-8")
        .replace(/^\uFEFF/, "");
      articles.push(JSON.parse(raw) as NewsArticle);
    } catch {
      // Skip malformed article files gracefully
    }
  }

  return articles.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function toArticleSummary(article: NewsArticle): ArticleSummary {
  return {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    productName: article.productName,
    category: article.category,
    subtopic: article.subtopic,
    author: article.author,
    publishedAt: article.publishedAt,
    readTimeMinutes: article.readTimeMinutes,
    image: article.image,
    imageAlt: article.imageAlt,
    sourceName: article.sourceName,
    featuredSlot: article.featuredSlot,
    trending: article.trending,
  };
}

export function getArticleBySlug(slug: string): NewsArticle | null {
  const filePath = path.join(ARTICLES_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const raw = fs
    .readFileSync(filePath, "utf-8")
    .replace(/^\uFEFF/, "");
  return JSON.parse(raw) as NewsArticle;
}

export function getArticlesByCategory(category: NewsCategory): NewsArticle[] {
  return getAllArticles().filter((a) => a.category === category);
}

export function getAllArticleSlugs(): string[] {
  return getAllArticles().map((article) => article.slug);
}

export function formatNewsDate(isoDate: string): string {
  const normalized = isoDate.includes("T") ? isoDate : `${isoDate}T00:00:00Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
