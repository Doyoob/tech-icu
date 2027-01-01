export const siteConfig = {
  brandName: "Tech ICU",
  fullTitle: "Tech ICU — Confirmed Tech Issues, AI Controversies & Missing Options",
  tagline: "Independent reporting on confirmed hardware flaws, software bugs, AI controversies, and what brands left out.",
  description:
    "Daily mini-articles tracking confirmed hardware defects, software bugs, AI controversies and backlash, update regressions, and missing features across phones, laptops, AI tools, audio, and smart home tech.",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    "https://tech-icu.vercel.app"
  ).replace(/\/+$/, ""),
};
