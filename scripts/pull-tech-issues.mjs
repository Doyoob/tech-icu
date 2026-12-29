#!/usr/bin/env node
/**
 * Tech ICU — Automated Google News RSS Tech-Issues Puller
 *
 * Fetches confirmed tech issues, bugs, hardware defects, update problems,
 * and missing-feature stories from trusted tech outlets via Google News RSS,
 * converts them into clean structured mini-article JSON files in `data/articles/`,
 * deduplicates against existing stories, and preserves flagship editorial posts.
 *
 * Usage:
 *   node scripts/pull-tech-issues.mjs --target 100
 *   node scripts/pull-tech-issues.mjs --max-new 8 --cap 150
 */

import fs from "node:fs";
import path from "node:path";

const ARTICLES_DIR = path.join(process.cwd(), "data", "articles");

const args = process.argv.slice(2);
function getNumArg(name, fallback) {
  const idx = args.indexOf(name);
  if (idx !== -1 && args[idx + 1]) {
    const parsed = Number.parseInt(args[idx + 1], 10);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return fallback;
}

const TARGET_TOTAL = getNumArg("--target", 100);
const MAX_NEW = getNumArg("--max-new", 120);
const CAP_TOTAL = getNumArg("--cap", 150);

const TRUSTED_SOURCES = [
  "9to5mac",
  "9to5google",
  "macrumors",
  "the verge",
  "windows central",
  "windows latest",
  "windows report",
  "windowsreport",
  "piunikaweb",
  "android authority",
  "android police",
  "android central",
  "bleepingcomputer",
  "ars technica",
  "tom's hardware",
  "tom's guide",
  "notebookcheck",
  "engadget",
  "zdnet",
  "pcmag",
  "techradar",
  "mac observer",
  "mobilesyrup",
  "appleinsider",
  "sammobile",
  "ytechb",
  "cnet",
  "mashable",
  "digital trends",
  "how-to geek",
  "xda",
  "neowin",
  "wccftech",
  "ign",
  "eurogamer",
  "the register",
  "gizmodo",
  "wired",
  "techcrunch",
  "gsmarena",
  "phonearena",
  "cult of mac",
  "makeuseof",
  "bgr",
  "lifehacker",
  "extremetech",
  "videocardz",
  "push square",
  "kotaku",
  "forbes",
  "slashgear",
  "laptop mag",
  "pc gamer",
  "pcworld",
  "macworld",
  "techspot",
  "techpowerup",
  "the hacker news",
  "malwarebytes",
  "tomsguide",
  "tomshardware",
  "pocket-lint",
  "imore",
  "t3",
  "trusted reviews",
  "what hi-fi",
  "soundguys",
  "rtings",
  "dpreview",
  "petapixel",
  "fstoppers",
  "dexerto",
  "pure xbox",
  "nintendo life",
  "gamesradar",
];

const FEEDS = [
  // Phones
  {
    query: 'iPhone bug OR issue OR "battery drain" OR overheating OR problem',
    category: "Phones",
    subtopic: "iPhone",
    image: "/images/articles/iphone-16.jpg",
    imageAlt: "Modern smartphone on a clean studio desk",
  },
  {
    query: 'Samsung Galaxy bug OR issue OR "green line" OR battery OR overheating',
    category: "Phones",
    subtopic: "Samsung",
    image: "/images/articles/google-pixel-8-pro.jpg",
    imageAlt: "Flagship Android smartphone resting on a studio desk",
  },
  {
    query: 'Google Pixel bug OR issue OR "battery drain" OR overheating OR problem',
    category: "Phones",
    subtopic: "Pixel",
    image: "/images/articles/google-pixel-8-pro.jpg",
    imageAlt: "Matte black Pixel smartphone on a textured desk",
  },
  {
    query: 'Android phone issue OR bug OR "battery drain" OR crash OR broken',
    category: "Phones",
    subtopic: "Android",
    image: "/images/articles/google-pixel-8-pro.jpg",
    imageAlt: "Android smartphone hardware review shot",
  },

  // Laptops & PC
  {
    query: 'MacBook issue OR problem OR bug OR screen OR battery OR missing',
    category: "Laptops & PC",
    subtopic: "MacBook",
    image: "/images/articles/macbook-air-m3.jpg",
    imageAlt: "Ultra-thin aluminum MacBook angled on a wooden desk",
  },
  {
    query: 'laptop overheating OR hinge OR recall OR battery OR "screen flicker" OR defect',
    category: "Laptops & PC",
    subtopic: "Windows Laptops",
    image: "/images/articles/asus-zephyrus-g14.jpg",
    imageAlt: "Thin aluminum laptop open on a matte dark desk",
  },
  {
    query: 'Nvidia OR AMD RTX GPU driver bug OR crash OR overheating OR melting OR issue',
    category: "Laptops & PC",
    subtopic: "Gaming & GPUs",
    image: "/images/articles/asus-zephyrus-g14.jpg",
    imageAlt: "Compact gaming laptop open on a dark studio desk",
  },
  {
    query: 'SSD OR monitor OR Thunderbolt dock failure OR bug OR firmware issue OR recall',
    category: "Laptops & PC",
    subtopic: "Monitors & Storage",
    image: "/images/articles/macbook-air-m3.jpg",
    imageAlt: "Minimalist desktop laptop setup with USB-C ports",
  },

  // Software & OS
  {
    query: '"Windows 11" bug OR issue OR broken OR update OR BSOD OR Wi-Fi',
    category: "Software & OS",
    subtopic: "Windows 11",
    image: "/images/articles/windows-11-24h2.jpg",
    imageAlt: "Windows ultrabook open on a bright office desk",
  },
  {
    query: 'iOS OR macOS update bug OR issue OR "battery drain" OR broken OR crash',
    category: "Software & OS",
    subtopic: "iOS & macOS",
    image: "/images/articles/macbook-air-m3.jpg",
    imageAlt: "Apple laptop showing clean aluminum edge on wooden desk",
  },
  {
    query: '"Android 15" OR "Android 16" OR "One UI" bug OR issue OR broken OR delay',
    category: "Software & OS",
    subtopic: "Android Updates",
    image: "/images/articles/google-pixel-8-pro.jpg",
    imageAlt: "Android phone resting on a concrete desk",
  },
  {
    query: 'Chrome OR Outlook OR Spotify OR WhatsApp OR Microsoft bug OR outage OR crash OR broken',
    category: "Software & OS",
    subtopic: "Apps & Security",
    image: "/images/articles/windows-11-24h2.jpg",
    imageAlt: "Modern laptop on sunlit desk running desktop applications",
  },

  // Audio & Wearables
  {
    query: 'Sony OR Bose OR AirPods headphones issue OR bug OR hinge OR crack OR ANC',
    category: "Audio & Wearables",
    subtopic: "Headphones",
    image: "/images/articles/sony-wh-1000xm5.jpg",
    imageAlt: "Matte black wireless over-ear headphones on a light stone desk",
  },
  {
    query: 'AirPods OR Galaxy Buds OR earbuds battery drain OR static OR disconnect OR bug',
    category: "Audio & Wearables",
    subtopic: "Earbuds",
    image: "/images/articles/sony-wh-1000xm5.jpg",
    imageAlt: "Wireless audio hardware resting on a clean desk",
  },
  {
    query: '"Apple Watch" OR "Galaxy Watch" OR Garmin bug OR "battery drain" OR crash OR issue',
    category: "Audio & Wearables",
    subtopic: "Smartwatches",
    image: "/images/articles/iphone-16.jpg",
    imageAlt: "Connected mobile and wearable hardware on studio tabletop",
  },
  {
    query: 'Sonos OR Bluetooth speaker app bug OR outage OR disconnect OR issue',
    category: "Audio & Wearables",
    subtopic: "Speakers",
    image: "/images/articles/sony-wh-1000xm5.jpg",
    imageAlt: "Matte black consumer audio gear on studio table",
  },

  // Smart Home & Gear
  {
    query: 'Ring OR Arlo OR Nest OR Eufy security camera issue OR outage OR subscription OR bug',
    category: "Smart Home & Gear",
    subtopic: "Security Cameras",
    image: "/images/articles/arlo-pro-5s.jpg",
    imageAlt: "White wireless outdoor home security camera mounted on modern siding",
  },
  {
    query: 'router OR Wi-Fi mesh OR Starlink outage OR firmware bug OR disconnect OR vulnerability',
    category: "Smart Home & Gear",
    subtopic: "Wi-Fi & Routers",
    image: "/images/articles/arlo-pro-5s.jpg",
    imageAlt: "Connected home networking and smart hardware device",
  },
  {
    query: 'PS5 OR Xbox OR "Nintendo Switch" issue OR drift OR overheating OR outage OR bug',
    category: "Smart Home & Gear",
    subtopic: "Gaming Consoles",
    image: "/images/articles/asus-zephyrus-g14.jpg",
    imageAlt: "Dark studio gaming hardware setup",
  },
  {
    query: '"smart TV" OR Roku OR "Apple TV" OR Fire TV ads OR bug OR update issue OR broken',
    category: "Smart Home & Gear",
    subtopic: "TVs & Streaming",
    image: "/images/articles/arlo-pro-5s.jpg",
    imageAlt: "Modern smart home hardware installation",
  },
];

const ISSUE_REGEX =
  /\b(bug|bugs|issue|issues|problem|problems|broken|break|breaks|breaking|fail|fails|failing|failure|drain|draining|overheat|overheating|crash|crashes|crashing|recall|recalled|defect|defective|flaw|flaws|crack|cracked|cracking|glitch|glitches|freeze|freezing|frozen|lag|laggy|drop|drops|dropping|outage|warning|missing|complaint|complaints|worst|skip|fix|fixes|fixing|delay|delayed|throttle|throttling|error|errors|brick|bricked|bricking|stuck|disconnect|disconnecting|paywall|subscription|down|vulnerability|flawed|regression|sluggish|burn-in|drift|melt|melting|hinge|slow|slowing|won't|doesn't|can't|not working|plagued|annoying|frustrat|green line|bootloop|dead|dying|static|flicker|flickering|backlash|lawsuit|lacks|removed|removing|kills|killing|ads|bloat|spam)\b/i;

const EXCLUDE_REGEX =
  /\b(best deal|black friday|cyber monday|prime day|lowest price|save \$|off at amazon|coupon|promo code|gift guide|buying guide|best laptops|best phones|best headphones|that won't fail|won’t fail|stock price|quarterly earnings|wall street|giveaway|sweepstakes|horoscope|wordle|connections hints)\b/i;

const PRODUCT_PATTERNS = [
  /iPhone\s?\d{1,2}(\s?(Pro Max|Pro|Plus|Air|e|mini))?/i,
  /iPad(\s?(Pro|Air|mini))?/i,
  /MacBook\s?(Air|Pro)(\s?M\d(\s?(Pro|Max))?)?/i,
  /Apple Watch(\s?(Ultra|Series\s?\d+|SE))?/i,
  /AirPods(\s?(Pro|Max|\d))?/i,
  /Samsung Galaxy\s?[A-Z]\d{1,2}(\s?(Ultra|Plus|FE|Flip|Fold))?/i,
  /Galaxy\s?(S\d{2}|Z\s?(Fold|Flip)\s?\d|Watch\s?\d|Buds\s?\d?)/i,
  /Google Pixel\s?\d{1,2}(\s?(Pro XL|Pro|Fold|a))?/i,
  /Pixel\s?\d{1,2}(\s?(Pro XL|Pro|Fold|a))?/i,
  /Windows\s?(11|10)(\s?2[3456]H\d)?/i,
  /macOS\s?[A-Za-z0-9.]+/i,
  /iOS\s?\d{1,2}(\.\d)?/i,
  /Android\s?\d{2}/i,
  /One UI\s?\d(\.\d)?/i,
  /Nvidia\s?(GeForce\s?)?RTX\s?\d{4}(\s?(Ti|Super))?/i,
  /AMD\s?(Ryzen|Radeon)\s?[A-Za-z0-9\s-]{2,14}/i,
  /Sony\s?WH-?1000XM\d/i,
  /Sonos(\s?app|\s?[A-Za-z0-9]+)?/i,
  /Nintendo Switch(\s?2)?/i,
  /PlayStation\s?5|PS5(\s?Pro)?/i,
  /Xbox(\s?(Series\s?[XS]|Game Pass))?/i,
  /Garmin(\s?[A-Za-z0-9]+)?/i,
  /Arlo(\s?[A-Za-z0-9]+)?/i,
  /Ring(\s?[A-Za-z0-9]+)?/i,
  /Google Nest|Nest(\s?[A-Za-z0-9]+)?/i,
  /Eufy(\s?[A-Za-z0-9]+)?/i,
  /Roku(\s?[A-Za-z0-9]+)?/i,
  /Fire TV(\s?Stick)?/i,
  /Apple TV/i,
  /Starlink/i,
  /Chrome|Outlook|WhatsApp|Spotify|Discord|Teams|YouTube/i,
];

function decodeXml(str) {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "have", "are",
  "was", "were", "has", "had", "not", "but", "can", "may", "will", "how",
  "why", "what", "when", "after", "new", "some", "still", "into", "over",
  "about", "users", "owners", "people", "report", "reports", "reporting",
  "issue", "issues", "problem", "problems", "bug", "bugs", "fix", "fixes",
]);

function titleSignature(title) {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
  );
}

function isNearDuplicate(sigA, existingSignatures) {
  if (sigA.size === 0) return false;
  for (const sigB of existingSignatures) {
    let overlap = 0;
    for (const w of sigA) {
      if (sigB.has(w)) overlap++;
    }
    const minSize = Math.min(sigA.size, sigB.size);
    if (minSize >= 3 && overlap / minSize >= 0.55) {
      return true;
    }
  }
  return false;
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 76)
    .replace(/-+$/, "");
}

function isTrustedSource(sourceName) {
  const lower = sourceName.toLowerCase();
  return TRUSTED_SOURCES.some((trusted) => lower.includes(trusted));
}

function extractProductName(title, fallbackSubtopic) {
  for (const pattern of PRODUCT_PATTERNS) {
    const match = title.match(pattern);
    if (match) {
      return match[0].trim();
    }
  }
  return fallbackSubtopic;
}

function classifySymptom(title) {
  const t = title.toLowerCase();
  if (/battery|drain|charging|charge/.test(t)) return "battery";
  if (/overheat|thermal|heat|hot|melt/.test(t)) return "thermal";
  if (/update|ios|macos|windows 11|one ui|android \d|firmware|patch|bsod/.test(t))
    return "update";
  if (/hinge|crack|screen|green line|display|flicker|burn-in|drift|recall|defect/.test(t))
    return "hardware";
  if (/wi-fi|wifi|bluetooth|disconnect|outage|down|network|signal/.test(t))
    return "connectivity";
  if (/subscription|paywall|ads|removed|missing|lacks/.test(t))
    return "missing-options";
  return "general";
}

function buildArticleFromRssItem(item, feed) {
  const rawTitle = decodeXml(item.title);
  const sourceName = decodeXml(item.source || "Tech News");
  // Google News appends " - Source Name" to titles; strip cleanly
  const cleanTitle = rawTitle
    .replace(new RegExp(`\\s[-–|]\\s${sourceName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"), "")
    .replace(/\s[-–]\s[^-–]{2,40}$/, (match) =>
      match.toLowerCase().includes(sourceName.toLowerCase().slice(0, 5)) ? "" : match
    )
    .trim();

  const slug = slugify(cleanTitle);
  const productName = extractProductName(cleanTitle, feed.subtopic);
  const symptomType = classifySymptom(cleanTitle);
  const publishedDate = item.pubDate ? new Date(item.pubDate) : new Date();
  const publishedAt = Number.isNaN(publishedDate.getTime())
    ? new Date().toISOString().slice(0, 10)
    : publishedDate.toISOString().slice(0, 10);

  const symptomCopy = {
    battery: {
      subtitle: `Reports tracked via ${sourceName} point to faster-than-expected battery drain or charging hiccups affecting ${productName} users.`,
      impactHeading: `What ${productName} owners are seeing`,
      impactBody: `According to reporting from ${sourceName}, affected ${productName} users are flagging noticeable drops in unplugged runtime, elevated standby drain, or inconsistent charging behavior. Battery regressions frequently spike immediately after major OS or firmware rollouts and can hit mobile-data commuters hardest.`,
      workaroundBullets: [
        `Inspect your battery usage breakdown to check whether a specific background app or modem process is spiking standby drain.`,
        `Verify you are running the latest hotfix patch—vendors often push quiet follow-up builds within two weeks of widespread drain reports.`,
        `Temporarily toggle high-drain radios (such as Always-On Display, 5G standalone, or aggressive background sync) while awaiting an official fix.`,
      ],
      missingIntro: `Battery trouble usually exposes missing power-management controls buyers wish ${productName} offered out of the box:`,
      missingList: [
        {
          title: "No one-tap rollback to the previous stable firmware",
          detail: "Once an update introduces battery drain, most ecosystems block easy downgrades back to the last reliable version.",
        },
        {
          title: "Limited per-radio power diagnostics",
          detail: "Standard battery menus rarely separate cellular modem drain, background indexing, and display draw clearly enough to isolate the culprit.",
        },
        {
          title: "Restricted charge-limit and bypass options",
          detail: "Not all devices expose granular 80% charging caps or true AC power passthrough to preserve long-term cell health.",
        },
      ],
    },
    thermal: {
      subtitle: `Thermal throttling, excess heat, or hardware stress on ${productName} is drawing renewed buyer scrutiny following coverage from ${sourceName}.`,
      impactHeading: `Why ${productName} heat reports matter before buying`,
      impactBody: `As highlighted by ${sourceName}, sustained workloads and real-world ambient conditions are pushing ${productName} temperatures higher than advertised benchmarks suggest. Excessive heat doesn't just make hardware uncomfortable to hold—it triggers automatic performance throttling, dimmed displays, and accelerated component wear over multi-year ownership.`,
      workaroundBullets: [
        `Avoid running heavy sustained loads while fast-charging simultaneously, which stacks battery heat on top of processor heat.`,
        `Ensure firmware and thermal driver packages are fully updated, as manufacturers often tune fan curves or power limits post-launch.`,
        `Keep vents unobstructed and test return-window performance under your real daily workload before keeping the device.`,
      ],
      missingIntro: `Thermal complaints often trace back to cooling and control options omitted at the factory:`,
      missingList: [
        {
          title: "No manual thermal or fan-curve override",
          detail: "Many compact devices lock users into opaque automatic profiles rather than offering a clean quiet-vs-cool power cap.",
        },
        {
          title: "Insufficient passive thermal headroom",
          detail: "Chasing thinner profiles frequently sacrifices vapor chambers or active cooling needed for uninterrupted heavy sessions.",
        },
        {
          title: "No built-in sustained temperature warning log",
          detail: "Users rarely get transparent diagnostics showing when or why performance was throttled.",
        },
      ],
    },
    update: {
      subtitle: `Fresh software or firmware rollout trouble reported by ${sourceName} is leaving ${productName} users dealing with regressions and broken behavior.`,
      impactHeading: `Confirmed rollout issues tracked on ${productName}`,
      impactBody: `Reporting from ${sourceName} highlights user complaints emerging around recent ${productName} updates. Update regressions remain one of the most frustrating problems in modern consumer tech—breaking previously working Wi-Fi, audio, sleep states, or UI responsiveness on otherwise healthy hardware.`,
      workaroundBullets: [
        `Pause non-security feature updates for 2–4 weeks whenever possible so early-adopter regressions are patched before reaching your main device.`,
        `Back up critical files before applying major version upgrades so a bad patch doesn't cost you a full workday.`,
        `Check the official release health dashboard or vendor community thread before manually forcing an install.`,
      ],
      missingIntro: `Botched updates keep spotlighting missing user controls across modern platforms:`,
      missingList: [
        {
          title: "No clean one-click update rollback",
          detail: "Rolling back a problematic OS or firmware patch is often time-limited or completely blocked on mobile and smart-home gear.",
        },
        {
          title: "No separation between security fixes and feature changes",
          detail: "Users are frequently forced to accept untested UI or AI changes just to receive routine monthly security patches.",
        },
        {
          title: "Opaque release notes",
          detail: "Changelogs rarely disclose known regressions upfront before prompting users to restart.",
        },
      ],
    },
    hardware: {
      subtitle: `Physical durability, display, or component concerns on ${productName} are back in focus after reporting from ${sourceName}.`,
      impactHeading: `Hardware and build defects flagged by owners`,
      impactBody: `Coverage via ${sourceName} draws attention to physical component or display issues surfacing on ${productName}. Unlike software bugs that can be patched over the air, hardware defects—such as display lines, fragile hinges, stick drift, or early part failures—often turn into costly out-of-warranty repair battles once the first year passes.`,
      workaroundBullets: [
        `Document any display, hinge, or hardware anomaly immediately with photos and timestamps while still inside the standard 1-year warranty.`,
        `Check whether the manufacturer has opened a silent service program or extended repair window for affected serial batches.`,
        `Pay with a credit card that adds extended warranty protection if buying hardware with known multi-year wear points.`,
      ],
      missingIntro: `Hardware failures become much worse when manufacturers omit basic repairability options:`,
      missingList: [
        {
          title: "No straightforward modular part replacement",
          detail: "Glued assemblies and serialized parts turn minor component wear into expensive full-unit swaps.",
        },
        {
          title: "Short default 1-year warranty coverage",
          detail: "Many recurring structural or display flaws appear between months 13 and 24—just outside standard coverage.",
        },
        {
          title: "Limited official self-repair parts availability",
          detail: "Third-party repair shops and owners often struggle to source genuine replacement parts at fair prices.",
        },
      ],
    },
    connectivity: {
      subtitle: `Wireless drops, outages, or flaky handshakes on ${productName} are frustrating owners, as reported by ${sourceName}.`,
      impactHeading: `Connectivity and stability problems reported`,
      impactBody: `According to ${sourceName}, ${productName} owners are experiencing frustrating connection drops, flaky Bluetooth/Wi-Fi handoffs, or service downtime. Unreliable wireless stability undermines even the best hardware specs when calls, streams, or local devices disconnect mid-task.`,
      workaroundBullets: [
        `Forget and re-pair affected wireless networks or Bluetooth profiles after applying firmware updates.`,
        `Test splitting 2.4GHz and 5GHz/6GHz bands or updating chipmaker drivers directly rather than relying solely on bundled defaults.`,
        `Verify whether the issue stems from a cloud service outage before factory-resetting local hardware.`,
      ],
      missingIntro: `Connectivity hiccups highlight missing fallback options on modern wireless gear:`,
      missingList: [
        {
          title: "No reliable wired or local-only fallback",
          detail: "Removing Ethernet jacks, 3.5mm audio ports, or local offline control leaves devices stranded when wireless or cloud servers falter.",
        },
        {
          title: "Minimal signal and interference diagnostics",
          detail: "Consumer apps rarely expose packet loss, band steering failures, or driver reset logs to help users troubleshoot quickly.",
        },
        {
          title: "Forced cloud dependency",
          detail: "Smart devices that require remote servers for basic local actions stop working whenever vendor infrastructure hiccups.",
        },
      ],
    },
    "missing-options": {
      subtitle: `Paywalls, ads, or removed features on ${productName} are sparking owner pushback following coverage from ${sourceName}.`,
      impactHeading: `Why buyers are pushing back on ${productName}`,
      impactBody: `As reported by ${sourceName}, frustration around ${productName} centers not just on bugs, but on missing options, recurring subscription gates, or unwanted ads creeping into paid hardware. Buyers increasingly expect devices they paid hundreds of dollars for to remain fully functional without ongoing fees or removed controls.`,
      workaroundBullets: [
        `Calculate the 3-year total cost of ownership—including mandatory subscriptions—before comparing sticker prices.`,
        `Review privacy and promo notification toggles during initial setup to disable optional upsells where supported.`,
        `Check whether competing hardware offers built-in local storage or unlocked features with $0 monthly fees.`,
      ],
      missingIntro: `Key buyer-friendly options missing or restricted here:`,
      missingList: [
        {
          title: "No subscription-free full feature access",
          detail: "Core capabilities buyers expect out of the box are increasingly gated behind monthly tiers or ad-supported defaults.",
        },
        {
          title: "No clean opt-out toggle for promotions or bloat",
          detail: "Disabling upsells and recommendations often requires digging through buried menus—or isn't offered at all.",
        },
        {
          title: "Closed ecosystem lock-in",
          detail: "Lack of open standards makes it harder to switch apps or keep hardware working independently long term.",
        },
      ],
    },
    general: {
      subtitle: `Confirmed issues and user complaints around ${productName} are drawing attention across tech reporting from ${sourceName}.`,
      impactHeading: `What is being reported on ${productName}`,
      impactBody: `Coverage from ${sourceName} highlights fresh complaints and real-world friction facing ${productName} users. Before spending money—or updating an already stable setup—buyers should weigh how widespread the problem is and whether an official fix has actually shipped yet.`,
      workaroundBullets: [
        `Read recent owner feedback from the past 30 days rather than relying solely on day-one launch reviews.`,
        `Hold off on non-urgent upgrades until the vendor confirms a permanent fix in an official changelog.`,
        `Keep receipts and test core features thoroughly during the retailer return window.`,
      ],
      missingIntro: `Common gaps buyers flag alongside issues like this on ${productName}:`,
      missingList: [
        {
          title: "No transparent public bug tracker",
          detail: "Consumers are often left guessing on forums for weeks before a manufacturer publicly acknowledges a known defect.",
        },
        {
          title: "Limited user-level diagnostic and rollback controls",
          detail: "Locked-down settings make it harder for everyday owners to isolate or bypass newly introduced glitches.",
        },
        {
          title: "Inconsistent post-warranty support",
          detail: "Known patterns don't always receive automatic extended coverage unless backlash grows loud enough.",
        },
      ],
    },
  };

  const copy = symptomCopy[symptomType];

  const tags = Array.from(
    new Set(
      [
        productName,
        feed.subtopic,
        feed.category,
        symptomType === "missing-options"
          ? "Missing Features"
          : symptomType.charAt(0).toUpperCase() + symptomType.slice(1),
      ].filter(Boolean)
    )
  ).slice(0, 4);

  return {
    slug,
    title: cleanTitle,
    subtitle: copy.subtitle,
    excerpt: `${cleanTitle} — tracked via ${sourceName} for ${productName} owners and prospective buyers.`,
    productName,
    category: feed.category,
    subtopic: feed.subtopic,
    tags,
    author: "Tech ICU Desk",
    publishedAt,
    readTimeMinutes: 2,
    image: feed.image,
    imageAlt: feed.imageAlt,
    imageCaption: `Issue report tracked via ${sourceName} covering ${productName}.`,
    sourceName,
    sourceUrl: item.link,
    keyTakeaways: [
      `${sourceName} reports: ${cleanTitle}.`,
      `Affects ${productName} users in the ${feed.category} (${feed.subtopic}) category.`,
      `Check workarounds below and verify official patch status before buying or updating.`,
    ],
    sections: [
      {
        heading: copy.impactHeading,
        paragraphs: [
          copy.impactBody,
          `This issue brief tracks the report originally published by ${sourceName} ("${cleanTitle}"). Because tech problems often evolve rapidly across firmware builds and hardware revisions, prospective buyers should confirm whether a permanent fix has rolled out before purchasing.`,
        ],
      },
      {
        heading: "What affected users can do right now",
        paragraphs: [
          `If you already own ${productName} or are actively considering buying one, these practical steps help minimize disruption while waiting for a permanent manufacturer fix:`,
        ],
        bullets: copy.workaroundBullets,
      },
    ],
    missingOptionsHeading: `What's missing or restricted on ${productName}`,
    missingOptionsIntro: copy.missingIntro,
    missingOptions: copy.missingList,
    verdict: `If you rely on ${productName} every day, keep an eye on follow-up patches and check the original report at ${sourceName} before upgrading or buying. Knowing the confirmed pain points upfront saves costly returns later.`,
  };
}

function parseRssItems(xml) {
  const items = [];
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
  for (const match of itemMatches) {
    const block = match[1];
    const title = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
    const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() ?? "";
    const pubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim() ?? "";
    const source = block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? "";
    if (title && link) {
      items.push({ title, link, pubDate, source });
    }
  }
  return items;
}

async function fetchFeed(feed) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
    feed.query
  )}&hl=en-US&gl=US&ceid=US:en`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "TechICU-NewsroomBot/1.0 (+https://github.com)",
        Accept: "application/rss+xml, application/xml, text/xml",
      },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml);
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  fs.mkdirSync(ARTICLES_DIR, { recursive: true });

  const existingFiles = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"));

  const existingSlugs = new Set(existingFiles.map((f) => f.replace(/\.json$/, "")));
  const existingNormalizedTitles = new Set();
  const existingSignatures = [];

  for (const file of existingFiles) {
    try {
      const data = JSON.parse(
        fs.readFileSync(path.join(ARTICLES_DIR, file), "utf-8")
      );
      existingNormalizedTitles.add(
        data.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
      );
      existingSignatures.push(titleSignature(data.title));
    } catch {
      // ignore
    }
  }

  console.log(
    `Starting Tech ICU Google News pull. Existing articles: ${existingSlugs.size} | Target: ${TARGET_TOTAL} | Max new: ${MAX_NEW}`
  );

  // Pull feeds in parallel batches of 5 for speed and politeness
  const candidates = [];
  for (let i = 0; i < FEEDS.length; i += 5) {
    const batch = FEEDS.slice(i, i + 5);
    const results = await Promise.all(batch.map((feed) => fetchFeed(feed)));
    batch.forEach((feed, idx) => {
      const items = results[idx];
      for (const item of items) {
        const cleanTitle = decodeXml(item.title);
        const sourceName = decodeXml(item.source || "");
        if (!sourceName || !isTrustedSource(sourceName)) continue;
        if (!ISSUE_REGEX.test(cleanTitle)) continue;
        if (EXCLUDE_REGEX.test(cleanTitle)) continue;
        candidates.push({ item, feed });
      }
    });
  }

  // Round-robin across categories so all 5 common sections stay balanced
  const byCategory = new Map();
  for (const entry of candidates) {
    const list = byCategory.get(entry.feed.category) ?? [];
    list.push(entry);
    byCategory.set(entry.feed.category, list);
  }

  // Sort each category bucket by newest pubDate first
  for (const list of byCategory.values()) {
    list.sort(
      (a, b) =>
        new Date(b.item.pubDate || 0).getTime() -
        new Date(a.item.pubDate || 0).getTime()
    );
  }

  const ordered = [];
  let addedInRound = true;
  let roundIdx = 0;
  while (addedInRound) {
    addedInRound = false;
    for (const list of byCategory.values()) {
      if (roundIdx < list.length) {
        ordered.push(list[roundIdx]);
        addedInRound = true;
      }
    }
    roundIdx++;
  }

  let created = 0;
  const neededForTarget = Math.max(0, TARGET_TOTAL - existingSlugs.size);
  const limitToCreate = Math.min(MAX_NEW, Math.max(neededForTarget, args.includes("--max-new") ? MAX_NEW : neededForTarget));

  for (const { item, feed } of ordered) {
    if (created >= limitToCreate) break;

    const article = buildArticleFromRssItem(item, feed);
    if (!article.slug || article.slug.length < 12) continue;

    const normTitle = article.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();

    const sig = titleSignature(article.title);
    if (
      existingSlugs.has(article.slug) ||
      existingNormalizedTitles.has(normTitle) ||
      isNearDuplicate(sig, existingSignatures)
    ) {
      continue;
    }

    fs.writeFileSync(
      path.join(ARTICLES_DIR, `${article.slug}.json`),
      JSON.stringify(article, null, 2) + "\n",
      "utf-8"
    );

    existingSlugs.add(article.slug);
    existingNormalizedTitles.add(normTitle);
    existingSignatures.push(sig);
    created++;
  }

  // Cap archive size cleanly if over CAP_TOTAL (never prune flagship featured articles)
  const allFilesAfter = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"));

  if (allFilesAfter.length > CAP_TOTAL) {
    const records = allFilesAfter.map((file) => {
      const fullPath = path.join(ARTICLES_DIR, file);
      const data = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
      return {
        file,
        fullPath,
        isFlagship: Boolean(data.featuredSlot) || !data.sourceUrl,
        date: new Date(data.publishedAt || 0).getTime(),
      };
    });

    const prunable = records
      .filter((r) => !r.isFlagship)
      .sort((a, b) => a.date - b.date);

    const toDelete = allFilesAfter.length - CAP_TOTAL;
    for (let i = 0; i < Math.min(toDelete, prunable.length); i++) {
      fs.unlinkSync(prunable[i].fullPath);
    }
  }

  const finalCount = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json")).length;

  console.log(
    `Done! Added ${created} new verified tech-issue articles. Total articles in archive: ${finalCount}.`
  );
}

main().catch((err) => {
  console.error("Puller failed:", err);
  process.exit(1);
});
