"use client";

import Script from "next/script";
import { adConfig } from "@/lib/ad-config";

/**
 * Loads ONE lightweight global overlay format (Adsterra Social Bar OR Monetag Vignette)
 * with `strategy="lazyOnload"` so it never blocks First Contentful Paint or LCP.
 */
export function AdNetworkScript() {
  if (adConfig.provider === "none" || !adConfig.globalScriptSrc) {
    return null;
  }

  return (
    <Script
      id={`ad-global-${adConfig.provider}`}
      src={adConfig.globalScriptSrc}
      strategy="lazyOnload"
      data-zone={adConfig.globalScriptZoneId || undefined}
      data-cfasync="false"
    />
  );
}
