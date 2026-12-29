import Link from "next/link";
import {
  formatNewsDate,
  getAllArticles,
  toArticleSummary,
} from "@/lib/articles";
import { NewsSidebar } from "@/components/NewsSidebar";
import { PaginatedFeed } from "@/components/PaginatedFeed";

export default function HomePage() {
  const articles = getAllArticles().map(toArticleSummary);

  const leadArticle =
    articles.find((a) => a.featuredSlot === "lead") ?? articles[0];
  const secondaryArticles = articles
    .filter((a) => a.slug !== leadArticle?.slug && a.featuredSlot === "secondary")
    .slice(0, 2);

  if (secondaryArticles.length < 2) {
    for (const candidate of articles) {
      if (
        candidate.slug !== leadArticle?.slug &&
        !secondaryArticles.some((s) => s.slug === candidate.slug)
      ) {
        secondaryArticles.push(candidate);
      }
      if (secondaryArticles.length === 2) break;
    }
  }

  const heroSlugs = new Set([
    leadArticle?.slug,
    ...secondaryArticles.map((a) => a.slug),
  ]);
  const latestFeed = articles.filter((a) => !heroSlugs.has(a.slug));

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-6">
      {/* Magazine Top Stories Grid — Fast LCP, Straight Into Journalism */}
      {leadArticle && (
        <section aria-label="Top stories" className="grid gap-7 lg:grid-cols-12">
          {/* Primary Lead Feature */}
          <article className="lg:col-span-8">
            <Link
              href={`/articles/${leadArticle.slug}`}
              className="group block"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                <img
                  src={leadArticle.image}
                  alt={leadArticle.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>

              <div className="mt-4">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                  <span className="text-[#D92D20] dark:text-[#EF4444]">
                    {leadArticle.category}
                  </span>
                  <span className="text-neutral-300 dark:text-neutral-700">·</span>
                  <span className="font-semibold text-neutral-500 dark:text-neutral-400">
                    {leadArticle.subtopic}
                  </span>
                </div>

                <h1 className="mt-2 text-2xl font-extrabold leading-[1.16] tracking-[-0.025em] text-neutral-950 transition-colors group-hover:text-[#D92D20] sm:text-[32px] dark:text-white dark:group-hover:text-[#EF4444]">
                  {leadArticle.title}
                </h1>

                <p className="mt-2.5 text-sm leading-relaxed text-neutral-600 sm:text-[15px] dark:text-neutral-400">
                  {leadArticle.excerpt}
                </p>

                <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
                  By{" "}
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                    {leadArticle.author}
                  </span>{" "}
                  · {formatNewsDate(leadArticle.publishedAt)} ·{" "}
                  {leadArticle.readTimeMinutes} min read
                </p>
              </div>
            </Link>
          </article>

          {/* Secondary Stacked Top Stories */}
          <div className="flex flex-col divide-y divide-neutral-200 border-t border-neutral-200 pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0 dark:divide-neutral-800 dark:border-neutral-800">
            {secondaryArticles.map((article) => (
              <article
                key={article.slug}
                className="py-5 first:pt-0 last:pb-0"
              >
                <Link
                  href={`/articles/${article.slug}`}
                  className="group block"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                    <img
                      src={article.image}
                      alt={article.imageAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <p className="mt-2.5 text-[10px] font-bold uppercase tracking-wider text-[#D92D20] dark:text-[#EF4444]">
                    {article.category} · {article.subtopic}
                  </p>
                  <h2 className="mt-1 text-base font-bold leading-snug tracking-[-0.015em] text-neutral-950 transition-colors group-hover:text-[#D92D20] dark:text-white dark:group-hover:text-[#EF4444]">
                    {article.title}
                  </h2>
                  <p className="mt-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    {formatNewsDate(article.publishedAt)} ·{" "}
                    {article.readTimeMinutes} min read
                  </p>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Main Newsroom Feed (Paginated Across All 100+ Reports) + Sidebar */}
      <section className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex items-baseline justify-between border-t-2 border-neutral-950 pt-2.5 dark:border-neutral-200">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-neutral-950 dark:text-white">
              Latest Issue Reports
            </h2>
            <span className="text-[11px] text-neutral-500 tabular-nums dark:text-neutral-400">
              {articles.length} verified reports tracked
            </span>
          </div>

          <PaginatedFeed
            articles={latestFeed}
            showCategoryBadge={true}
            showInFeedAd={true}
          />
        </div>

        <div className="lg:col-span-4">
          <NewsSidebar allArticles={articles} />
        </div>
      </section>
    </div>
  );
}
