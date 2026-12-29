"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ArticleSummary } from "@/types/article";
import { PaginatedFeed } from "@/components/PaginatedFeed";

interface CategoryArchiveClientProps {
  categorySlug: string;
  categoryName: string;
  subtopics: string[];
  articles: ArticleSummary[];
}

export function CategoryArchiveClient({
  categorySlug,
  categoryName,
  subtopics,
  articles,
}: CategoryArchiveClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTopic = searchParams.get("topic") ?? "All";

  const filtered = useMemo(() => {
    if (activeTopic === "All") return articles;
    const target = activeTopic.toLowerCase();
    return articles.filter(
      (a) =>
        a.subtopic.toLowerCase() === target ||
        a.title.toLowerCase().includes(target) ||
        a.productName.toLowerCase().includes(target)
    );
  }, [articles, activeTopic]);

  const selectTopic = (topic: string) => {
    if (topic === "All") {
      router.push(`/category/${categorySlug}`);
    } else {
      router.push(`/category/${categorySlug}?topic=${encodeURIComponent(topic)}`);
    }
  };

  return (
    <div>
      {/* Subtopic Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-4 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => selectTopic("All")}
          className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            activeTopic === "All"
              ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
              : "border border-neutral-200 text-neutral-700 hover:border-neutral-900 dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-500"
          }`}
        >
          All {categoryName} ({articles.length})
        </button>
        {subtopics.map((sub) => {
          const isSelected = activeTopic.toLowerCase() === sub.toLowerCase();
          return (
            <button
              key={sub}
              type="button"
              onClick={() => selectTopic(sub)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? "bg-[#D92D20] text-white"
                  : "border border-neutral-200 text-neutral-700 hover:border-neutral-900 dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-500"
              }`}
            >
              {sub}
            </button>
          );
        })}
      </div>

      <PaginatedFeed
        key={activeTopic}
        articles={filtered}
        showCategoryBadge={false}
        showInFeedAd={true}
      />
    </div>
  );
}
