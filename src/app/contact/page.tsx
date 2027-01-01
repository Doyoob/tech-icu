import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact & Corrections",
  description:
    "Submit a confirmed tech bug or product issue tip, request an article correction, or reach the Tech ICU editorial desk.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6">
      <div className="border-b-2 border-neutral-950 pb-4 dark:border-neutral-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#D92D20] dark:text-[#EF4444]">
          Get In Touch
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.025em] text-neutral-950 sm:text-4xl dark:text-white">
          Contact &amp; Corrections
        </h1>
        <p className="mt-2 text-base text-neutral-600 dark:text-neutral-400">
          Spotted a confirmed hardware defect, broken software update, factual
          correction, or attribution request? Send a note to the Tech ICU desk.
        </p>
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <ContactForm />
        </div>

        <aside className="space-y-6 md:col-span-5">
          <div className="border-l-[3px] border-[#D92D20] bg-neutral-50 px-4 py-4 text-xs leading-relaxed dark:border-[#EF4444] dark:bg-[#171717]">
            <p className="font-extrabold uppercase tracking-wider text-neutral-900 dark:text-white">
              Fastest Way to Report an Issue
            </p>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">
              When tipping us off to a product defect or broken update, please
              include the exact model or OS build number plus a public thread,
              changelog, or official support link so we can verify it before
              publishing.
            </p>
          </div>

          <div className="border-t border-neutral-200 pt-4 text-xs dark:border-neutral-800">
            <p className="font-bold uppercase tracking-wider text-neutral-900 dark:text-neutral-200">
              Publisher &amp; Legal Inquiries
            </p>
            <p className="mt-2 leading-relaxed text-neutral-600 dark:text-neutral-400">
              For attribution updates, takedown requests, or corrections, use
              the form or open an issue directly on our public tracker. Please
              also review our{" "}
              <Link
                href="/disclaimer"
                className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
              >
                Disclaimer
              </Link>{" "}
              and{" "}
              <Link
                href="/terms"
                className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
              >
                Terms
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
