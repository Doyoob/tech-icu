import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_NAV } from "@/types/article";

export const metadata: Metadata = {
  title: "About Tech ICU",
  description:
    "Learn about Tech ICU's mission, editorial methodology, and how we track confirmed hardware defects, software bugs, AI controversies, and missing product features.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6">
      <div className="border-b-2 border-neutral-950 pb-4 dark:border-neutral-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#D92D20] dark:text-[#EF4444]">
          About Us
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.025em] text-neutral-950 sm:text-4xl dark:text-white">
          About Tech ICU
        </h1>
        <p className="mt-2 text-base text-neutral-600 dark:text-neutral-400">
          Independent short-form reporting focused strictly on what breaks, what
          fails, and what brands leave out—before you spend your money.
        </p>
      </div>

      <div className="mt-8 space-y-8 text-[15px] leading-[1.8] text-neutral-800 dark:text-neutral-300">
        <section>
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-neutral-950 dark:text-white">
            Why Tech ICU exists
          </h2>
          <p className="mt-2.5">
            Most technology coverage focuses on launch-day hype, unboxing
            impressions, and benchmark peaks. Real ownership tells a different
            story: hinges that crack after month twelve, software updates that
            break Wi-Fi or drain batteries, hardware options quietly locked
            behind higher tiers, and AI features pushed onto users without clear
            privacy controls.
          </p>
          <p className="mt-3">
            <strong>Tech ICU</strong> tracks those confirmed issues in concise,
            scannable mini-articles so everyday buyers and power users can check
            known risks in two minutes instead of digging through hundreds of
            forum threads.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-neutral-950 dark:text-white">
            What we cover
          </h2>
          <ul className="mt-3 divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
            {CATEGORY_NAV.map((item) => (
              <li key={item.slug} className="py-3 text-sm">
                <Link
                  href={`/category/${item.slug}`}
                  className="font-bold text-neutral-950 hover:text-[#D92D20] dark:text-white dark:hover:text-[#EF4444]"
                >
                  {item.name}
                </Link>
                <span className="text-neutral-600 dark:text-neutral-400">
                  {" "}
                  — {item.description}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-neutral-950 dark:text-white">
            Editorial standards &amp; source attribution
          </h2>
          <p className="mt-2.5">
            Accuracy matters. We do not invent defects or speculate on
            unverified rumors. Every issue brief published on Tech ICU is either
            an original consumer audit grounded in widespread public owner
            reports or a concise summary tracking confirmed reporting from
            established technology publications (such as 9to5Mac, 9to5Google,
            Ars Technica, BleepingComputer, The Verge, Tom&apos;s Hardware,
            Windows Latest, PiunikaWeb, Notebookcheck, and MacRumors).
          </p>
          <p className="mt-3">
            Whenever we summarize a developing bug or AI controversy originally
            broken by another outlet, we prominently credit the source and link
            directly to their original investigation.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-neutral-950 dark:text-white">
            Corrections &amp; tips
          </h2>
          <p className="mt-2.5">
            If a manufacturer has permanently patched a bug we tracked, or if
            you spot an error or attribution issue in any article, please reach
            out through our{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
            >
              Contact &amp; Corrections page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
