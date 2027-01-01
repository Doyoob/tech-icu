import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Tech ICU handles visitor analytics, third-party advertising cookies, external links, and user privacy.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6">
      <div className="border-b-2 border-neutral-950 pb-4 dark:border-neutral-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#D92D20] dark:text-[#EF4444]">
          Privacy
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-[-0.025em] text-neutral-950 sm:text-4xl dark:text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
          Last updated: January 1, 2027
        </p>
      </div>

      <div className="mt-8 space-y-7 text-[15px] leading-[1.8] text-neutral-800 dark:text-neutral-300">
        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            1. Overview
          </h2>
          <p className="mt-2">
            Tech ICU (<code>tech-icu.vercel.app</code>) respects your privacy.
            We do not require account registration, do not sell personal email
            lists, and do not collect sensitive personal data to read our
            articles. This Privacy Policy explains what limited technical data
            is processed by our hosting, analytics, and advertising partners.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            2. Analytics &amp; Log Data
          </h2>
          <p className="mt-2">
            We use <strong>Vercel Web Analytics</strong> to measure aggregate
            traffic trends such as page views, referring websites, general
            country-level geography, and browser/device types. Vercel Web
            Analytics is designed to measure site performance without storing
            cross-site tracking cookies. Standard server logs (such as IP
            address, timestamp, and requested URL) may be temporarily processed
            by Vercel for security, abuse prevention, and uptime monitoring.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            3. Third-Party Advertising &amp; Cookies
          </h2>
          <p className="mt-2">
            To keep Tech ICU free to read, we display ads served by third-party
            advertising networks (such as Adsterra, Monetag, or Google AdSense).
            These third-party ad partners may use cookies, web beacons, or
            device identifiers to deliver ads, cap ad frequency, prevent fraud,
            and measure ad performance in accordance with their own privacy
            policies.
          </p>
          <p className="mt-2.5">
            You can manage or block third-party cookies anytime through your
            browser settings or opt out of personalized advertising through
            industry portals such as{" "}
            <a
              href="https://optout.aboutads.info/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
            >
              Digital Advertising Alliance (DAA)
            </a>{" "}
            or{" "}
            <a
              href="https://www.youronlinechoices.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
            >
              Your Online Choices (EU)
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            4. Local Preferences
          </h2>
          <p className="mt-2">
            Tech ICU stores a single non-identifying preference in your
            browser&apos;s <code>localStorage</code> (<code>techicu-theme</code>
            ) strictly to remember whether you selected Light Mode or Dark Mode.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            5. External Websites
          </h2>
          <p className="mt-2">
            Articles include links to original technology news publishers and
            optional product alternatives. Once you leave Tech ICU, your visit
            is governed by the privacy policy of the destination website.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            6. Children&apos;s Privacy
          </h2>
          <p className="mt-2">
            Tech ICU is a general-audience technology news publication and does
            not knowingly collect personal information from children under 13
            years of age.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-extrabold text-neutral-950 dark:text-white">
            7. Contact Us
          </h2>
          <p className="mt-2">
            If you have questions about this Privacy Policy, please reach us via
            our{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#D92D20] underline underline-offset-2 dark:text-[#EF4444]"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
