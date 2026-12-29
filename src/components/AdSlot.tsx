"use client";

import Script from "next/script";
import { adConfig } from "@/lib/ad-config";

export type AdSlotVariant = "native" | "sidebar";

interface AdSlotProps {
  slotId: string;
  variant?: AdSlotVariant;
  className?: string;
}

const SLOT_META: Record<
  AdSlotVariant,
  { minHeight: string; description: string }
> = {
  native: {
    minHeight: "min-h-[110px]",
    description: "Native Banner Slot (Adsterra / Monetag)",
  },
  sidebar: {
    minHeight: "min-h-[250px]",
    description: "300 × 250 Sidebar Slot",
  },
};

/**
 * Lightweight Phase 1 Ad Slot (max 2 on-page units per view).
 * Uses `strategy="lazyOnload"` when live scripts are configured so Core Web Vitals
 * and Google SEO rankings stay fast.
 */
export function AdSlot({
  slotId,
  variant = "native",
  className = "",
}: AdSlotProps) {
  const meta = SLOT_META[variant];
  const isLive = adConfig.provider !== "none";

  const liveSrc =
    variant === "native"
      ? adConfig.nativeBannerScriptSrc
      : adConfig.sidebarScriptSrc;
  const liveContainerId =
    variant === "native"
      ? adConfig.nativeBannerContainerId
      : adConfig.sidebarContainerId;

  if (isLive && liveSrc) {
    return (
      <aside
        aria-label="Advertisement"
        data-ad-slot={slotId}
        data-ad-provider={adConfig.provider}
        className={`w-full ${className}`}
      >
        <p className="mb-1 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
          Advertisement
        </p>
        <div
          id={liveContainerId}
          className={`flex w-full items-center justify-center ${meta.minHeight}`}
        />
        <Script
          id={`ad-slot-${slotId}`}
          src={liveSrc}
          strategy="lazyOnload"
          data-cfasync="false"
        />
      </aside>
    );
  }

  if (!adConfig.showPlaceholders) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slotId}
      className={`w-full ${className}`}
    >
      <p className="mb-1 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
        Advertisement
      </p>
      <div
        className={`flex w-full flex-col items-center justify-center gap-0.5 border border-neutral-200 bg-neutral-50 text-center text-neutral-400 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-500 ${meta.minHeight}`}
      >
        <span className="text-xs font-medium">{meta.description}</span>
        <span className="font-mono text-[10px] opacity-80">{slotId}</span>
      </div>
    </aside>
  );
}
