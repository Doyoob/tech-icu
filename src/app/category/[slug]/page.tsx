import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  getAllArticles,
  getArticlesByCategory,
  toArticleSummary,
} from "@/lib/articles";
import {
  CATEGORY_NAV,
  LEGACY_CATEGORY_REDIRECTS,
  slugToCategory,
} from "@/types/article";
import { NewsSidebar } from "@/components/NewsSidebar";
import { CategoryArchiveClient } from "@/components/CategoryArchiveClient";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return CATEGORY_NAV.map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = slugToCategory(slug);
  if (!item) return { title: "Section Not Found" };

  return {
    title: `${item.name} — Confirmed Issues, Bugs & Missing Options`,
    description: item.description,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  if (LEGACY_CATEGORY_REDIRECTS[slug.toLowerCase()]) {
    redirect(`/category/${LEGACY_CATEGORY_REDIRECTS[slug.toLowerCase()]}`);
  }

  const categoryItem = slugToCategory(slug);
  if (!categoryItem) {
    notFound();
  }

  const allSummaries = getAllArticles().map(toArticleSummary);
  const categoryArticles = getArticlesByCategory(categoryItem.name).map(
    toArticleSummary
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-6">
      <div className="border-b-2 border-neutral-950 pb-3 dark:border-neutral-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#D92D20] dark:text-[#EF4444]">
          Section Archive
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.025em] text-neutral-950 dark:text-white">
          {categoryItem.name}
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          {categoryItem.description}
        </p>
      </div>

      <div className="mt-7 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense
            fallback={
              <div className="py-8 text-xs text-neutral-500">
                Loading {categoryItem.name} reports...
              </div>
            }
          >
            <CategoryArchiveClient
              categorySlug={categoryItem.slug}
              categoryName={categoryItem.name}
              subtopics={categoryItem.subtopics}
              articles={categoryArticles}
            />
          </Suspense>
        </div>

        <div className="lg:col-span-4">
          <NewsSidebar allArticles={allSummaries} />
        </div>
      </div>
    </div>
  );
}
