"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { CATEGORY_NAV } from "@/types/article";
import { ThemeToggle } from "@/components/ThemeToggle";

interface HeaderProps {
  tickerItems: Array<{ slug: string; title: string; category: string }>;
}

export function Header({ tickerItems }: HeaderProps) {
  const router = useRouter();
  const navRef = useRef<HTMLDivElement>(null);
  const [hoveredDropdown, setHoveredDropdown] = useState<string | null>(null);
  const [pinnedDropdown, setPinnedDropdown] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const closeAllDropdowns = () => {
    setHoveredDropdown(null);
    setPinnedDropdown(null);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        closeAllDropdowns();
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeAllDropdowns();
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]"
    >
      {/* Thin Newsroom Issue Ticker Strip */}
      {tickerItems.length > 0 && (
        <div className="border-b border-neutral-800 bg-[#141414] text-neutral-200">
          <div className="mx-auto flex h-8 max-w-[1200px] items-center gap-3 overflow-hidden px-4 text-xs sm:px-6">
            <span className="shrink-0 bg-[#D92D20] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Tracking
            </span>
            <div className="flex min-w-0 items-center gap-4 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {tickerItems.slice(0, 3).map((item, idx) => (
                <span key={item.slug} className="inline-flex items-center gap-4">
                  <Link
                    href={`/articles/${item.slug}`}
                    className="truncate text-[11px] font-medium text-neutral-200 transition-colors hover:text-white hover:underline"
                  >
                    {item.title}
                  </Link>
                  {idx < 2 && (
                    <span className="text-neutral-600" aria-hidden="true">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Editorial Masthead with Common Category Dropdowns */}
      <div className="mx-auto flex h-15 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-5 xl:gap-6">
          <Link
            href="/"
            onClick={closeAllDropdowns}
            className="flex shrink-0 items-baseline gap-0.5 text-xl font-black uppercase tracking-[-0.04em] text-neutral-950 dark:text-white"
          >
            <span>TECH</span>
            <span className="text-[#D92D20] dark:text-[#EF4444]">ICU</span>
          </Link>

          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {CATEGORY_NAV.map((item) => {
              const isOpen =
                pinnedDropdown === item.slug || hoveredDropdown === item.slug;
              return (
                <div
                  key={item.slug}
                  className="relative"
                  onMouseEnter={() => setHoveredDropdown(item.slug)}
                  onMouseLeave={() => setHoveredDropdown(null)}
                >
                  <div className="flex items-center">
                    <Link
                      href={`/category/${item.slug}`}
                      onClick={closeAllDropdowns}
                      className="whitespace-nowrap px-2 py-2 text-[13px] font-semibold text-neutral-700 transition-colors hover:text-[#D92D20] dark:text-neutral-300 dark:hover:text-[#EF4444]"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Open ${item.name} menu`}
                      aria-expanded={isOpen}
                      onClick={() =>
                        setPinnedDropdown((prev) =>
                          prev === item.slug ? null : item.slug
                        )
                      }
                      className="-ml-1.5 inline-flex h-7 w-6 items-center justify-center text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isOpen ? "rotate-180 text-[#D92D20]" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {/* Clean Editorial Dropdown Panel */}
                  {isOpen && (
                    <div className="absolute left-0 top-full z-50 w-52 pt-1">
                      <div className="border border-neutral-200 bg-white py-1.5 shadow-lg shadow-black/5 dark:border-neutral-800 dark:bg-[#161616] dark:shadow-black/40">
                        <Link
                          href={`/category/${item.slug}`}
                          onClick={closeAllDropdowns}
                          className="block border-b border-neutral-100 px-4 py-2 text-xs font-bold text-neutral-950 transition-colors hover:bg-neutral-50 hover:text-[#D92D20] dark:border-neutral-800 dark:text-white dark:hover:bg-neutral-800/70 dark:hover:text-[#EF4444]"
                        >
                          All {item.name}
                        </Link>
                        {item.subtopics.map((sub) => (
                          <Link
                            key={sub}
                            href={`/category/${item.slug}?topic=${encodeURIComponent(sub)}`}
                            onClick={closeAllDropdowns}
                            className="block px-4 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-[#D92D20] dark:text-neutral-300 dark:hover:bg-neutral-800/70 dark:hover:text-[#EF4444]"
                          >
                            {sub}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white cursor-pointer"
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 lg:hidden dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Drawer */}
      {searchOpen && (
        <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-[#171717]">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-[1200px] items-center gap-2 sm:px-2"
          >
            <Search className="h-4 w-4 shrink-0 text-neutral-400" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reported issues, bugs, or products (e.g. iPhone battery, Windows 11 Wi-Fi, hinge)..."
              className="w-full bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-500 dark:text-white dark:placeholder:text-neutral-400"
            />
            <button
              type="submit"
              className="shrink-0 bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#D92D20] dark:bg-white dark:text-neutral-950 dark:hover:bg-[#EF4444] dark:hover:text-white cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-3 lg:hidden dark:border-neutral-800 dark:bg-[#111111]">
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {CATEGORY_NAV.map((item) => {
              const expanded = mobileExpanded === item.slug;
              return (
                <div key={item.slug} className="py-2">
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/category/${item.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-sm font-bold text-neutral-900 hover:text-[#D92D20] dark:text-neutral-100 dark:hover:text-[#EF4444]"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-label={`Toggle ${item.name} subtopics`}
                      onClick={() =>
                        setMobileExpanded((prev) =>
                          prev === item.slug ? null : item.slug
                        )
                      }
                      className="inline-flex h-7 w-7 items-center justify-center text-neutral-500 dark:text-neutral-400 cursor-pointer"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                  {expanded && (
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 pl-2">
                      {item.subtopics.map((sub) => (
                        <Link
                          key={sub}
                          href={`/category/${item.slug}?topic=${encodeURIComponent(sub)}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-xs font-medium text-neutral-600 hover:text-[#D92D20] dark:text-neutral-400 dark:hover:text-[#EF4444]"
                        >
                          {sub}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
