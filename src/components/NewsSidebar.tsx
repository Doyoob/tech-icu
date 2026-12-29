import Link from "next/link";
import { CATEGORY_NAV, type ArticleSummary } from "@/types/article";
import { formatNewsDate } from "@/lib/articles";
import { AdSlot } from "@/components/AdSlot";

interface NewsSidebarProps {
  allArticles: ArticleSummary[];
  excludeSlug?: string;
}

export function NewsSidebar({ allArticles, excludeSlug }: NewsSidebarProps) {
  const trending = allArticles
    .filter((a) => a.slug !== excludeSlug)
    .sort((a, b) => Number(Boolean(b.trending)) - Number(Boolean(a.trending)))
    .slice(0, 5);

  const categoryCounts = CATEGORY_NAV.map((item) => ({
    name: item.name,
    slug: item.slug,
    count: allArticles.filter((a) => a.category === item.name).length,
  }));

  return (
    <aside className="space-y-8">
      {/* Numbered Trending Issues List */}
      <div>
        <div className="border-t-2 border-neutral-950 pt-2.5 dark:border-neutral-200">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-neutral-950 dark:text-white">
            Most Reported Issues
          </h2>
        </div>

        <ol className="mt-3 divide-y divide-neutral-200 dark:divide-neutral-800">
          {trending.map((article, idx) => (
            <li key={article.slug} className="py-3 first:pt-2 last:pb-0">
              <Link
                href={`/articles/${article.slug}`}
                className="group flex items-start gap-3"
              >
                <span className="mt-0.5 text-lg font-black leading-none text-neutral-300 tabular-nums transition-colors group-hover:text-[#D92D20] dark:text-neutral-700 dark:group-hover:text-[#EF4444]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#D92D20] dark:text-[#EF4444]">
                    {article.category}
                  </p>
                  <h3 className="mt-0.5 text-[13px] font-bold leading-snug text-neutral-900 transition-colors group-hover:text-[#D92D20] dark:text-neutral-100 dark:group-hover:text-[#EF4444]">
                    {article.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                    {formatNewsDate(article.publishedAt)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      {/* Single Clean Phase 1 Sidebar Ad Unit */}
      <AdSlot slotId="sidebar-rect" variant="sidebar" />

      {/* Common Section Directory */}
      <div>
        <div className="border-t-2 border-neutral-950 pt-2.5 dark:border-neutral-200">
          <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-neutral-950 dark:text-white">
            Browse Sections
          </h2>
        </div>
        <ul className="mt-2 divide-y divide-neutral-200 text-xs dark:divide-neutral-800">
          {categoryCounts.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/category/${item.slug}`}
                className="flex items-center justify-between py-2.5 font-semibold text-neutral-700 transition-colors hover:text-[#D92D20] dark:text-neutral-300 dark:hover:text-[#EF4444]"
              >
                <span>{item.name}</span>
                <span className="text-[11px] font-normal text-neutral-400 tabular-nums dark:text-neutral-500">
                  {item.count} {item.count === 1 ? "report" : "reports"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
