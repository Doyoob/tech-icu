import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Editorial, accuracy, trademark, and advertising/affiliate disclaimer for Tech ICU.",
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6">
      <div className="border-b-2 border-neutral-950 pb-4 dark:border-neutral-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#D92D20] dark:text-[#EF4444]">
          Disclosures
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.025em] text-neutral-950 sm:text-4xl dark:text-white">
          Disclaimer
        </h1>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
          Last updated: January 1, 2027
        </p>
      </div>

      <div className="mt-8 space-y-7 text-[15px] leading-[1.8] text-neutral-800 dark:text-neutral-300">
        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            Consumer Reports &amp; Product Issues
          </h2>
          <p className="mt-2">
            Reports published on Tech ICU summarize recurring hardware defects,
            software bugs, AI controversies, and missing features documented by
            public owners, community forums, and established technology news
            outlets. Documenting a widespread pattern does not mean every
            individual device or software installation will experience the same
            defect, nor does it guarantee that a manufacturer has not
            subsequently fixed the issue in a newer revision or patch.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            No Affiliation or Endorsement
          </h2>
          <p className="mt-2">
            Tech ICU is an independent publication. We are not affiliated with,
            sponsored by, or endorsed by Apple, Microsoft, Google, Samsung,
            Sony, ASUS, Nvidia, AMD, OpenAI, Anthropic, Meta, or any other
            brand discussed on this website. All product names, logos, and
            trademarks are the property of their respective owners and are used
            strictly for editorial identification and commentary.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            Advertising &amp; Affiliate Disclosure
          </h2>
          <p className="mt-2">
            Tech ICU is supported by third-party display/native advertising and
            may occasionally include outbound affiliate links to alternative
            products or software services. Clicking an affiliate link and making
            a purchase may earn Tech ICU a small commission at no additional
            cost to you. Advertising never influences which defects or missing
            features we report.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            Source Attribution &amp; Corrections
          </h2>
          <p className="mt-2">
            Where an article tracks a developing report from an external
            publication, the source is credited alongside a direct link to the
            original piece. If you are a publisher or manufacturer requesting a
            correction, status update, or image/link removal, please contact us
            on our{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
            >
              Contact page
            </Link>{" "}
            and we will respond promptly.
          </p>
        </section>
      </div>
    </div>
  );
}
