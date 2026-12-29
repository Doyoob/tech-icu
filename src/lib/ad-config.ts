export type AdNetworkProvider = "none" | "adsterra" | "monetag";

/**
 * Phase 1 Single-Network Ad Configuration.
 * Pick ONE network at a time (Adsterra OR Monetag) to keep page speed fast for SEO.
 * Configure via `.env.local` (see `.env.example`) without touching component code.
 */
export const adConfig = {
  provider: (process.env.NEXT_PUBLIC_AD_NETWORK ?? "none") as AdNetworkProvider,

  /**
   * Show subtle placeholder boxes for the 2 on-page ad slots when no live
   * network is active yet. Set NEXT_PUBLIC_SHOW_AD_PLACEHOLDERS="false" to hide.
   */
  showPlaceholders: process.env.NEXT_PUBLIC_SHOW_AD_PLACEHOLDERS !== "false",

  /** Slot 1 (Global Overlay): Adsterra Social Bar OR Monetag Vignette / In-Page Push */
  globalScriptSrc:
    process.env.NEXT_PUBLIC_AD_NETWORK === "monetag"
      ? process.env.NEXT_PUBLIC_MONETAG_VIGNETTE_SRC ?? ""
      : process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_SRC ?? "",

  globalScriptZoneId: process.env.NEXT_PUBLIC_MONETAG_ZONE_ID ?? "",

  /** Slot 2 (Mid-Article / In-Feed): Native Banner */
  nativeBannerScriptSrc: process.env.NEXT_PUBLIC_AD_NATIVE_SCRIPT_SRC ?? "",
  nativeBannerContainerId:
    process.env.NEXT_PUBLIC_AD_NATIVE_CONTAINER_ID ?? "container-native-banner",

  /** Slot 3 (Sidebar Desktop): Optional 300x250 Display / Native Unit */
  sidebarScriptSrc: process.env.NEXT_PUBLIC_AD_SIDEBAR_SCRIPT_SRC ?? "",
  sidebarContainerId:
    process.env.NEXT_PUBLIC_AD_SIDEBAR_CONTAINER_ID ?? "container-sidebar-rect",
};
