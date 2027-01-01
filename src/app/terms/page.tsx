import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Terms and Conditions governing your use of Tech ICU, content attribution, troubleshooting disclaimers, and external links.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6">
      <div className="border-b-2 border-neutral-950 pb-4 dark:border-neutral-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#D92D20] dark:text-[#EF4444]">
          Legal
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.025em] text-neutral-950 sm:text-4xl dark:text-white">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
          Last updated: January 1, 2027
        </p>
      </div>

      <div className="mt-8 space-y-7 text-[15px] leading-[1.8] text-neutral-800 dark:text-neutral-300">
        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            1. Acceptance of Terms
          </h2>
          <p className="mt-2">
            By accessing or reading <strong>Tech ICU</strong> (
            <code>tech-icu.vercel.app</code>), you agree to be bound by these
            Terms and Conditions and our{" "}
            <Link
              href="/privacy-policy"
              className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
            >
              Privacy Policy
            </Link>
            . If you do not agree with any part of these terms, please
            discontinue use of the website.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            2. Informational Purpose Only
          </h2>
          <p className="mt-2">
            All articles, issue briefs, checklists, and workarounds published on
            Tech ICU are provided strictly for general informational and
            consumer-awareness purposes. Software updates, hardware revisions,
            and vendor policies change frequently; we make no guarantee that any
            reported issue affects all units or remains unresolved at the time
            you read a post.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            3. Troubleshooting &amp; Limitation of Liability
          </h2>
          <p className="mt-2">
            Any troubleshooting step, setting change, driver update, or
            workaround mentioned on Tech ICU is performed strictly at your own
            risk. Always back up your files before modifying operating system
            settings or installing firmware updates. Tech ICU and its
            contributors shall not be liable for any direct, indirect,
            incidental, or consequential damages—including data loss, voided
            warranties, or hardware malfunctions—resulting from your use of
            information on this site.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            4. Intellectual Property &amp; Third-Party Attribution
          </h2>
          <p className="mt-2">
            Original editorial copy, site code, and layout on Tech ICU belong to
            Tech ICU. Third-party trademarks, product names, and logos mentioned
            in articles (including Apple, Microsoft, Google, Samsung, Sony,
            ASUS, Nvidia, AMD, Anthropic, and OpenAI) remain the property of
            their respective owners. When Tech ICU summarizes news from external
            publishers, credit and a direct link to the original report are
            provided; copyright holders may contact us via our{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
            >
              Contact page
            </Link>{" "}
            for prompt attribution edits or removal requests.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            5. External Links &amp; Advertising
          </h2>
          <p className="mt-2">
            Tech ICU contains outbound links to original news publishers,
            retailers, and third-party advertisements. We do not control and are
            not responsible for the content, privacy practices, pricing, or
            availability of third-party websites.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            6. Changes to These Terms
          </h2>
          <p className="mt-2">
            We may revise these Terms and Conditions at any time without prior
            notice. Updated terms take effect immediately upon posting on this
            page.
          </p>
        </section>
      </div>
    </div>
  );
}
