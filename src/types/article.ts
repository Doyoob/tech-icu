export type NewsCategory =
  | "AI Issues"
  | "Phones"
  | "Laptops & PC"
  | "Software & OS"
  | "Audio & Wearables"
  | "Smart Home & Gear";

export interface CategoryNavItem {
  name: NewsCategory;
  slug: string;
  description: string;
  subtopics: string[];
}

export const CATEGORY_NAV: CategoryNavItem[] = [
  {
    name: "AI Issues",
    slug: "ai-issues",
    description:
      "AI controversies, privacy backlash, hallucinations, outages, forced AI features, and safety flaws.",
    subtopics: [
      "ChatGPT & OpenAI",
      "Gemini & Claude",
      "Copilot & Apple AI",
      "Privacy & Backlash",
    ],
  },
  {
    name: "Phones",
    slug: "phones",
    description:
      "Confirmed smartphone defects, battery drain bugs, overheating reports, and missing flagship options.",
    subtopics: ["iPhone", "Android", "Samsung", "Pixel"],
  },
  {
    name: "Laptops & PC",
    slug: "laptops-pc",
    description:
      "Hardware flaws, soldered memory limits, thermal throttling, GPU/SSD issues, and missing ports.",
    subtopics: ["MacBook", "Windows Laptops", "Gaming & GPUs", "Monitors & Storage"],
  },
  {
    name: "Software & OS",
    slug: "software-os",
    description:
      "Broken updates, Wi-Fi and sleep regressions, app crashes, and removed OS customization options.",
    subtopics: ["Windows 11", "iOS & macOS", "Android Updates", "Apps & Security"],
  },
  {
    name: "Audio & Wearables",
    slug: "audio-wearables",
    description:
      "Headphone hinge failures, earbud battery bugs, ANC problems, and smartwatch issues.",
    subtopics: ["Headphones", "Earbuds", "Smartwatches", "Speakers"],
  },
  {
    name: "Smart Home & Gear",
    slug: "smart-home-gear",
    description:
      "Subscription paywalls, security camera drops, Wi-Fi router bugs, console defects, and TV glitches.",
    subtopics: ["Security Cameras", "Wi-Fi & Routers", "Gaming Consoles", "TVs & Streaming"],
  },
];

export const NEWS_CATEGORIES: NewsCategory[] = CATEGORY_NAV.map((c) => c.name);

export function categoryToSlug(category: NewsCategory): string {
  const found = CATEGORY_NAV.find((c) => c.name === category);
  return found ? found.slug : category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function slugToCategory(slug: string): CategoryNavItem | null {
  const normalized = slug.toLowerCase();
  return CATEGORY_NAV.find((c) => c.slug === normalized) ?? null;
}

export const LEGACY_CATEGORY_REDIRECTS: Record<string, string> = {
  ai: "ai-issues",
  apple: "phones",
  windows: "software-os",
  android: "phones",
  audio: "audio-wearables",
  "smart-home": "smart-home-gear",
};

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  quote?: {
    text: string;
    attribution: string;
  };
  bullets?: string[];
}

export interface MissingFeatureNote {
  title: string;
  detail: string;
}

export interface NewsArticle {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  productName: string;
  category: NewsCategory;
  subtopic: string;
  tags: string[];
  author: string;
  publishedAt: string;
  readTimeMinutes: number;
  image: string;
  imageAlt: string;
  imageCaption: string;
  featuredSlot?: "lead" | "secondary";
  trending?: boolean;
  sourceName?: string;
  sourceUrl?: string;
  keyTakeaways: string[];
  sections: ArticleSection[];
  missingOptionsHeading: string;
  missingOptionsIntro: string;
  missingOptions: MissingFeatureNote[];
  verdict: string;
  alternativeNote?: {
    productName: string;
    reason: string;
    url: string;
  };
}

export interface ArticleSummary {
  slug: string;
  title: string;
  excerpt: string;
  productName: string;
  category: NewsCategory;
  subtopic: string;
  author: string;
  publishedAt: string;
  readTimeMinutes: number;
  image: string;
  imageAlt: string;
  sourceName?: string;
  featuredSlot?: "lead" | "secondary";
  trending?: boolean;
}
