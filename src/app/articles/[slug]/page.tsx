import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ExternalLink } from "lucide-react";
import {
  formatNewsDate,
  getAllArticles,
  getAllArticleSlugs,
  getArticleBySlug,
  toArticleSummary,
} from "@/lib/articles";
import { categoryToSlug } from "@/types/article";
import { AdSlot } from "@/components/AdSlot";
import { NewsSidebar } from "@/components/NewsSidebar";
import { ShareButton } from "@/components/ShareButton";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return { title: "Article Not Found" };
  }

  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const allSummaries = getAllArticles().map(toArticleSummary);
  const relatedArticles = allSummaries
    .filter((a) => a.slug !== article.slug && a.category === article.category)
    .slice(0, 3);

  const fallbackRelated =
    relatedArticles.length >= 3
      ? relatedArticles
      : [
          ...relatedArticles,
          ...allSummaries.filter(
            (a) =>
              a.slug !== article.slug &&
              !relatedArticles.some((r) => r.slug === a.slug)
          ),
        ].slice(0, 3);

  const catSlug = categoryToSlug(article.category);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
      >
        <Link href="/" className="hover:text-[#D92D20] dark:hover:text-[#EF4444]">
          Home
        </Link>
        <ChevronRight className="h-3 w-3 opacity-60" />
        <Link
          href={`/category/${catSlug}`}
          className="font-semibold text-[#D92D20] hover:underline dark:text-[#EF4444]"
        >
          {article.category}
        </Link>
        <ChevronRight className="h-3 w-3 opacity-60" />
        <Link
          href={`/category/${catSlug}?topic=${encodeURIComponent(article.subtopic)}`}
          className="text-neutral-700 hover:underline dark:text-neutral-300"
        >
          {article.subtopic}
        </Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Main Editorial Article */}
        <article className="lg:col-span-8">
          <header>
            <h1 className="text-2xl font-extrabold leading-[1.15] tracking-[-0.025em] text-neutral-950 sm:text-[36px] dark:text-white">
              {article.title}
            </h1>

            <p className="mt-3 text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-400">
              {article.subtitle}
            </p>

            {/* Byline Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-neutral-200 py-3 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-neutral-900 dark:text-neutral-100">
                  {article.author}
                </span>
                <span>·</span>
                <time dateTime={article.publishedAt}>
                  Updated {formatNewsDate(article.publishedAt)}
                </time>
                <span>·</span>
                <span>{article.readTimeMinutes} min read</span>
                {article.sourceName && (
                  <>
                    <span>·</span>
                    <span>Source: {article.sourceName}</span>
                  </>
                )}
              </div>
              <ShareButton />
            </div>
          </header>

          {/* Featured Editorial Image */}
          <figure className="mt-6">
            <div className="aspect-[16/9] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
              <img
                src={article.image}
                alt={article.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
              {article.imageCaption}
            </figcaption>
          </figure>

          {/* Editorial Key Takeaways */}
          <section
            aria-label="Key takeaways"
            className="mt-7 border-l-[3px] border-[#D92D20] bg-neutral-50 px-5 py-4 dark:border-[#EF4444] dark:bg-[#171717]"
          >
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-neutral-900 dark:text-neutral-100">
              Key Takeaways
            </p>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
              {article.keyTakeaways.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>

          {/* Flowing Editorial Sections */}
          <div className="mt-8 space-y-8">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-extrabold tracking-[-0.02em] text-neutral-950 sm:text-2xl dark:text-white">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-4 text-[16px] leading-[1.78] text-neutral-800 dark:text-neutral-300">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {section.quote && (
                  <blockquote className="my-5 border-l-2 border-neutral-300 pl-4 dark:border-neutral-700">
                    <p className="text-[15px] italic leading-relaxed text-neutral-700 dark:text-neutral-300">
                      &ldquo;{section.quote.text}&rdquo;
                    </p>
                    <footer className="mt-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                      — {section.quote.attribution}
                    </footer>
                  </blockquote>
                )}

                {section.bullets && (
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-neutral-800 dark:text-neutral-300">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Mid-Article Native Banner (Primary Phase 1 Slot) */}
          <div className="my-8">
            <AdSlot slotId="article-mid-native" variant="native" />
          </div>

          {/* What's Missing / Restricted */}
          <section id="missing-options">
            <h2 className="text-xl font-extrabold tracking-[-0.02em] text-neutral-950 sm:text-2xl dark:text-white">
              {article.missingOptionsHeading}
            </h2>
            <p className="mt-2.5 text-[16px] leading-[1.75] text-neutral-800 dark:text-neutral-300">
              {article.missingOptionsIntro}
            </p>

            <ul className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
              {article.missingOptions.map((item) => (
                <li key={item.title} className="py-3.5 text-[15px] leading-relaxed">
                  <strong className="font-bold text-neutral-950 dark:text-white">
                    {item.title}:{" "}
                  </strong>
                  <span className="text-neutral-700 dark:text-neutral-300">
                    {item.detail}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Editorial Verdict + Original Source Attribution */}
          <section className="mt-8">
            <h2 className="text-xl font-extrabold tracking-[-0.02em] text-neutral-950 sm:text-2xl dark:text-white">
              The bottom line
            </h2>
            <p className="mt-2.5 text-[16px] leading-[1.78] text-neutral-800 dark:text-neutral-300">
              {article.verdict}
            </p>

            {article.sourceUrl && article.sourceName && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border border-neutral-200 bg-neutral-50 px-4 py-3 text-xs dark:border-neutral-800 dark:bg-[#171717]">
                <span className="text-neutral-600 dark:text-neutral-400">
                  Originally tracked via{" "}
                  <strong className="text-neutral-950 dark:text-white">
                    {article.sourceName}
                  </strong>
                </span>
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1 font-bold text-[#D92D20] hover:underline dark:text-[#EF4444]"
                >
                  <span>Read original report</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {article.alternativeNote && (
              <p className="mt-4 border-t border-neutral-200 pt-4 text-sm leading-relaxed text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">
                <strong className="font-bold text-neutral-950 dark:text-white">
                  Alternative worth checking:{" "}
                </strong>
                <a
                  href={article.alternativeNote.url}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="font-semibold text-[#D92D20] underline underline-offset-2 hover:text-neutral-950 dark:text-[#EF4444] dark:hover:text-white"
                >
                  {article.alternativeNote.productName}
                </a>{" "}
                — {article.alternativeNote.reason}
              </p>
            )}
          </section>

          {/* Tags Strip */}
          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-5 text-xs dark:border-neutral-800">
            <span className="font-bold uppercase tracking-wider text-neutral-400">
              Topics:
            </span>
            {article.tags.map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="border border-neutral-200 px-2.5 py-1 font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:text-neutral-950 dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-white"
              >
                {tag}
              </Link>
            ))}
          </div>

          {/* More Issue Reports */}
          <section className="mt-10 border-t-2 border-neutral-950 pt-4 dark:border-neutral-200">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.12em] text-neutral-950 dark:text-white">
              More Issue Reports
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-3">
              {fallbackRelated.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/articles/${rel.slug}`}
                  className="group block"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                    <img
                      src={rel.image}
                      alt={rel.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[#D92D20] dark:text-[#EF4444]">
                    {rel.category}
                  </p>
                  <h3 className="mt-1 text-sm font-bold leading-snug text-neutral-950 transition-colors group-hover:text-[#D92D20] dark:text-white dark:group-hover:text-[#EF4444]">
                    {rel.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        </article>

        {/* Right Editorial Sidebar */}
        <div className="lg:col-span-4">
          <NewsSidebar allArticles={allSummaries} excludeSlug={article.slug} />
        </div>
      </div>
    </div>
  );
}
