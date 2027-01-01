"use client";

import { useState } from "react";

const SUBJECT_OPTIONS = [
  "Submit a Confirmed Tech Issue / Bug Tip",
  "Request an Article Correction or Update",
  "Publisher Attribution / Removal Request",
  "General Inquiry",
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const mailBody = [
      `Name: ${name || "Anonymous"}`,
      `Reply Email: ${email || "Not provided"}`,
      `Topic: ${subject}`,
      "",
      message.trim(),
    ].join("\n");

    const mailtoUrl = `mailto:contact@tech-icu.vercel.app?subject=${encodeURIComponent(
      `[Tech ICU] ${subject}`
    )}&body=${encodeURIComponent(mailBody)}`;

    setSubmitted(true);
    window.location.href = mailtoUrl;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="contact-name"
          className="block text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300"
        >
          Your Name
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Optional"
          className="mt-1.5 h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-[#171717] dark:text-white dark:focus:border-neutral-400"
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300"
        >
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-[#171717] dark:text-white dark:focus:border-neutral-400"
        />
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="block text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300"
        >
          Topic
        </label>
        <select
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="mt-1.5 h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-[#171717] dark:text-white dark:focus:border-neutral-400"
        >
          {SUBJECT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300"
        >
          Details / Source Link
        </label>
        <textarea
          id="contact-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share the product name, confirmed issue, article URL, or correction details..."
          className="mt-1.5 w-full border border-neutral-300 bg-white p-3 text-sm text-neutral-900 outline-none focus:border-neutral-900 dark:border-neutral-700 dark:bg-[#171717] dark:text-white dark:focus:border-neutral-400"
        />
      </div>

      <button
        type="submit"
        className="bg-neutral-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#D92D20] dark:bg-white dark:text-neutral-950 dark:hover:bg-[#EF4444] dark:hover:text-white cursor-pointer"
      >
        Send Message
      </button>

      {submitted && (
        <p className="border-l-2 border-emerald-600 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          Your email client should open with your message pre-filled. Thank you
          for helping keep Tech ICU accurate.
        </p>
      )}
    </form>
  );
}
