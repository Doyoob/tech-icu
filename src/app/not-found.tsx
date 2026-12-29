import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#D92D20]">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-neutral-950 dark:text-white">
        This issue report couldn&apos;t be found
      </h1>
      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
        The article may have been moved or hasn&apos;t been published yet.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block bg-neutral-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#D92D20] dark:bg-white dark:text-neutral-950 dark:hover:bg-[#EF4444] dark:hover:text-white"
      >
        Back to Front Page
      </Link>
    </div>
  );
}
