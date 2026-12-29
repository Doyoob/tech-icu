import type { Metadata } from "next";
import { getAllArticles, toArticleSummary } from "@/lib/articles";
import { NewsSidebar } from "@/components/NewsSidebar";
import { PaginatedFeed } from "@/components/PaginatedFeed";

export const metadata: Metadata = {
  title: "Search Issue Reports",
  description:
    "Search Tech ICU mini-articles for confirmed bugs, hardware issues, and missing features.",
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  const tokens = trimmed.toLowerCase().split(/\s+/).filter(Boolean);

  const allArticles = getAllArticles();
  const allSummaries = allArticles.map(toArticleSummary);

  const matches = tokens.length
    ? allArticles
        .filter((article) => {
          const corpus = [
            article.title,
            article.subtitle,
            article.excerpt,
            article.productName,
            article.category,
            article.subtopic,
            article.sourceName ?? "",
            ...article.tags,
            ...article.keyTakeaways,
            ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
            ...article.missingOptions.map((m) => `${m.title} ${m.detail}`),
          ]
            .join(" ")
            .toLowerCase();

          return tokens.every((token) => corpus.includes(token));
        })
        .map(toArticleSummary)
    : allSummaries;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="border-b-2 border-neutral-950 pb-4 dark:border-neutral-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#D92D20] dark:text-[#EF4444]">
          Archive Search
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.025em] text-neutral-950 sm:text-3xl dark:text-white">
          {trimmed ? `Results for "${trimmed}"` : "All Issue Reports"}
        </h1>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          {matches.length} {matches.length === 1 ? "article" : "articles"} found
        </p>

        <form action="/search" method="get" className="mt-4 flex max-w-lg gap-2">
          <input
            type="text"
            name="q"
            defaultValue={trimmed}
            placeholder="Search a product, bug, or missing feature..."
            className="h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-[#171717] dark:text-white dark:focus:border-neutral-400"
          />
          <button
            type="submit"
            className="shrink-0 bg-neutral-950 px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#D92D20] dark:bg-white dark:text-neutral-950 dark:hover:bg-[#EF4444] dark:hover:text-white cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PaginatedFeed
            articles={matches}
            showCategoryBadge={true}
            showInFeedAd={false}
          />
        </div>

        <div className="lg:col-span-4">
          <NewsSidebar allArticles={allSummaries} />
        </div>
      </div>
    </div>
  );
}
