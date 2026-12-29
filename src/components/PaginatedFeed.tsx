"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { categoryToSlug, type ArticleSummary } from "@/types/article";
import { AdSlot } from "@/components/AdSlot";

const PAGE_SIZE = 12;

function formatShortDate(isoDate: string): string {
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

interface PaginatedFeedProps {
  articles: ArticleSummary[];
  showCategoryBadge?: boolean;
  showInFeedAd?: boolean;
}

export function PaginatedFeed({
  articles,
  showCategoryBadge = true,
  showInFeedAd = true,
}: PaginatedFeedProps) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return articles.slice(start, start + PAGE_SIZE);
  }, [articles, safePage]);

  const goToPage = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (articles.length === 0) {
    return (
      <div className="mt-4 border border-neutral-200 p-8 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        No issue reports found in this topic yet.
      </div>
    );
  }

  return (
    <div>
      <div className="mt-4 divide-y divide-neutral-200 dark:divide-neutral-800">
        {pageItems.map((article, idx) => (
          <Fragment key={article.slug}>
            <article className="py-6 first:pt-2">
              <div className="grid gap-4 sm:grid-cols-12 sm:items-start">
                <Link
                  href={`/articles/${article.slug}`}
                  className="group block sm:col-span-5"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                    <img
                      src={article.image}
                      alt={article.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>

                <div className="sm:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                    {showCategoryBadge && (
                      <>
                        <Link
                          href={`/category/${categoryToSlug(article.category)}`}
                          className="text-[#D92D20] hover:underline dark:text-[#EF4444]"
                        >
                          {article.category}
                        </Link>
                        <span className="text-neutral-300 dark:text-neutral-700">
                          ·
                        </span>
                      </>
                    )}
                    <Link
                      href={`/category/${categoryToSlug(article.category)}?topic=${encodeURIComponent(article.subtopic)}`}
                      className="font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                    >
                      {article.subtopic}
                    </Link>
                    {article.sourceName && (
                      <>
                        <span className="text-neutral-300 dark:text-neutral-700">
                          ·
                        </span>
                        <span className="font-medium text-neutral-400 dark:text-neutral-500">
                          via {article.sourceName}
                        </span>
                      </>
                    )}
                  </div>

                  <Link
                    href={`/articles/${article.slug}`}
                    className="group mt-1 block"
                  >
                    <h3 className="text-lg font-bold leading-snug tracking-[-0.015em] text-neutral-950 transition-colors group-hover:text-[#D92D20] dark:text-white dark:group-hover:text-[#EF4444]">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {article.excerpt}
                    </p>
                  </Link>

                  <p className="mt-2.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    By{" "}
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                      {article.author}
                    </span>{" "}
                    · {formatShortDate(article.publishedAt)} ·{" "}
                    {article.readTimeMinutes} min read
                  </p>
                </div>
              </div>
            </article>

            {showInFeedAd && idx === 3 && (
              <div className="py-5">
                <AdSlot slotId="home-native-in-feed" variant="native" />
              </div>
            )}
          </Fragment>
        ))}
      </div>

      {/* Editorial Pagination Bar */}
      {totalPages > 1 && (
        <nav
          aria-label="Article pagination"
          className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-5 text-xs dark:border-neutral-800"
        >
          <span className="text-neutral-500 dark:text-neutral-400">
            Page <strong className="text-neutral-900 dark:text-white">{safePage}</strong> of{" "}
            {totalPages} ({articles.length} reports)
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(safePage - 1)}
              className="border border-neutral-200 px-3 py-1.5 font-semibold text-neutral-700 transition-colors hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-500 cursor-pointer"
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => goToPage(num)}
                aria-current={num === safePage ? "page" : undefined}
                className={`min-w-[32px] border px-2 py-1.5 font-semibold tabular-nums transition-colors cursor-pointer ${
                  num === safePage
                    ? "border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-neutral-200 text-neutral-700 hover:border-neutral-900 dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-500"
                }`}
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="border border-neutral-200 px-3 py-1.5 font-semibold text-neutral-700 transition-colors hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-500 cursor-pointer"
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
