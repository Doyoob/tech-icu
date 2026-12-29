import Link from "next/link";
import { CATEGORY_NAV } from "@/types/article";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-[#0d0d0d]">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-baseline gap-0.5 text-lg font-black uppercase tracking-[-0.04em] text-neutral-950 dark:text-white"
            >
              <span>TECH</span>
              <span className="text-[#D92D20] dark:text-[#EF4444]">ICU</span>
            </Link>
            <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Independent tech issue tracking and short-form reporting. We track
              confirmed hardware defects, broken software updates, and missing
              features across trusted tech sources.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-900 dark:text-neutral-200">
              Sections
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              {CATEGORY_NAV.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/category/${item.slug}`}
                    className="hover:text-[#D92D20] dark:hover:text-[#EF4444]"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-neutral-900 dark:text-neutral-200">
              Sources &amp; Editorial Note
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              Reports synthesize confirmed issues from public owner threads and
              trusted technology journalism via Google News, always crediting
              and linking the original reporting outlet.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-neutral-200 pt-5 text-[11px] text-neutral-500 sm:flex-row dark:border-neutral-800 dark:text-neutral-500">
          <p>© {new Date().getFullYear()} Tech ICU. All rights reserved.</p>
          <p>Focused strictly on confirmed tech issues, bugs, and omissions.</p>
        </div>
      </div>
    </footer>
  );
}
