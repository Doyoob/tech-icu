export type AdNetworkProvider = "none" | "adsterra" | "monetag";

/**
 * Phase 1 Single-Network Ad Configuration (Adsterra active for tech-icu.vercel.app).
 * Values can be overridden anytime via Vercel Environment Variables.
 */
export const adConfig = {
  provider: (process.env.NEXT_PUBLIC_AD_NETWORK ?? "adsterra") as AdNetworkProvider,

  showPlaceholders: process.env.NEXT_PUBLIC_SHOW_AD_PLACEHOLDERS === "true",

  /** Placement 1 (Global): Adsterra Social Bar */
  globalScriptSrc:
    process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_SRC ??
    "https://bauval.org/14/e446df66eb528b0a7d1164beb926eace",

  globalScriptZoneId: process.env.NEXT_PUBLIC_MONETAG_ZONE_ID ?? "",

  /** Placement 2 (Mid-Article / In-Feed): Adsterra Native Banner */
  nativeBannerScriptSrc:
    process.env.NEXT_PUBLIC_AD_NATIVE_SCRIPT_SRC ??
    "https://bauval.org/21/07c99aeb958408976f3c7cc233d321e9",
  nativeBannerContainerId:
    process.env.NEXT_PUBLIC_AD_NATIVE_CONTAINER_ID ??
    "container-07c99aeb958408976f3c7cc233d321e9",

  /** Placement 3 (Sidebar Desktop): Adsterra 300x250 Banner */
  sidebarBannerKey:
    process.env.NEXT_PUBLIC_AD_SIDEBAR_KEY ??
    "aaa1955cb932aac3fc796509760639b6",
  sidebarScriptSrc:
    process.env.NEXT_PUBLIC_AD_SIDEBAR_SCRIPT_SRC ??
    "https://bauval.org/22/aaa1955cb932aac3fc796509760639b6",
};
