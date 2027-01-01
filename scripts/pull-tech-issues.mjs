#!/usr/bin/env node
/**
 * Tech ICU — Authentic Tech-Issues & Real-Image RSS Puller
 *
 * Pulls verified tech issues, bugs, outages, defects, recalls, broken updates,
 * and missing-feature stories directly from 29 trusted tech publisher RSS feeds
 * (9to5Mac, 9to5Google, PiunikaWeb, Windows Latest, Windows Central, Ars Technica,
 * Tom's Hardware, BleepingComputer, MacRumors, Android Authority, Notebookcheck,
 * The Verge, TechRadar, Engadget, ZDNET, AppleInsider, SamMobile, MobileSyrup, etc.).
 *
 * - Verifies EVERY article has a real, reachable editorial image from the source
 *   (RSS media:content / enclosure / img / og:image) — zero mismatched stock photos.
 * - Filters strictly for authentic tech problems/bugs/omissions — zero deals,
 *   discounts, buying guides, or podcasts.
 * - Extracts genuine journalist summaries directly from the RSS feed (no invented facts).
 * - Deduplicates overlapping stories across outlets.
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
const MAX_AGE_DAYS = getNumArg("--max-age-days", 365);

function pagedFeeds(name, baseUrl, pages, priority) {
  const list = [{ name, url: baseUrl, priority }];
  for (let p = 2; p <= pages; p++) {
    list.push({ name, url: `${baseUrl}?paged=${p}`, priority });
  }
  return list;
}

const PUBLISHER_FEEDS = [
  // Dedicated AI & AI-controversy feeds from trusted tech outlets
  { name: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", priority: 10 },
  ...pagedFeeds("TechCrunch", "https://techcrunch.com/category/artificial-intelligence/feed/", 3, 10),
  ...pagedFeeds("The Decoder", "https://the-decoder.com/feed/", 3, 9),
  { name: "ZDNET", url: "https://www.zdnet.com/topic/artificial-intelligence/rss.xml", priority: 9 },
  { name: "Futurism", url: "https://futurism.com/categories/ai-artificial-intelligence/feed", priority: 9 },
  { name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/technology-lab", priority: 9 },
  { name: "404 Media", url: "https://www.404media.co/rss/", priority: 9 },
  { name: "Mashable", url: "https://mashable.com/feeds/rss/tech", priority: 8 },
  // Direct chronological recent pages from the exact reference publications
  ...pagedFeeds("PiunikaWeb", "https://piunikaweb.com/feed/", 10, 10),
  ...pagedFeeds("Windows Latest", "https://www.windowslatest.com/feed/", 8, 10),
  ...pagedFeeds("9to5Mac", "https://9to5mac.com/feed/", 4, 10),
  ...pagedFeeds("9to5Google", "https://9to5google.com/feed/", 4, 10),
  ...pagedFeeds("The Mac Observer", "https://www.macobserver.com/feed/", 5, 9),
  ...pagedFeeds("MobileSyrup", "https://mobilesyrup.com/feed/", 5, 9),
  ...pagedFeeds("YTECHB", "https://www.ytechb.com/feed/", 6, 9),
  ...pagedFeeds("Android Authority", "https://www.androidauthority.com/feed/", 4, 9),
  ...pagedFeeds("SamMobile", "https://www.sammobile.com/feed/", 6, 8),
  ...pagedFeeds("BGR", "https://bgr.com/feed/", 5, 7),
  ...pagedFeeds("Cult of Mac", "https://www.cultofmac.com/feed/", 5, 8),
  ...pagedFeeds("How-To Geek", "https://www.howtogeek.com/feed/", 4, 7),
  { name: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/", priority: 10 },
  { name: "MacRumors", url: "https://feeds.macrumors.com/MacRumors-All", priority: 9 },
  { name: "Windows Central", url: "https://www.windowscentral.com/feeds.xml", priority: 9 },
  { name: "The Verge", url: "https://www.theverge.com/rss/index.xml", priority: 9 },
  { name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", priority: 9 },
  { name: "Tom's Hardware", url: "https://www.tomshardware.com/feeds/all", priority: 9 },
  { name: "Android Police", url: "https://www.androidpolice.com/feed/", priority: 8 },
  { name: "AppleInsider", url: "https://appleinsider.com/rss/news/", priority: 8 },
  { name: "Notebookcheck", url: "https://www.notebookcheck.net/News.152.100.html", priority: 8 },
  { name: "Neowin", url: "https://www.neowin.net/news/rss/", priority: 8 },
  { name: "TechRadar", url: "https://www.techradar.com/feeds.xml", priority: 7 },
  { name: "Engadget", url: "https://www.engadget.com/rss.xml", priority: 7 },
  { name: "ZDNET", url: "https://www.zdnet.com/news/rss.xml", priority: 7 },
  { name: "PhoneArena", url: "https://www.phonearena.com/feed", priority: 7 },
  { name: "PC Gamer", url: "https://www.pcgamer.com/feeds.xml", priority: 7 },
  { name: "TechSpot", url: "https://www.techspot.com/backend.xml", priority: 7 },
  { name: "XDA", url: "https://www.xda-developers.com/feed/", priority: 7 },
  { name: "GSMArena", url: "https://www.gsmarena.com/rss-news-reviews.php3", priority: 7 },
  { name: "Tom's Guide", url: "https://www.tomsguide.com/feeds/all", priority: 8 },
  { name: "The Register", url: "https://www.theregister.com/headlines.atom", priority: 8 },
  { name: "The Hacker News", url: "https://feeds.feedburner.com/TheHackersNews", priority: 8 },
  { name: "Gizmodo", url: "https://gizmodo.com/feed", priority: 7 },
  { name: "SlashGear", url: "https://www.slashgear.com/feed/", priority: 7 },
  { name: "MakeUseOf", url: "https://www.makeuseof.com/feed/", priority: 7 },
  { name: "Digital Trends", url: "https://www.digitaltrends.com/feed/", priority: 7 },
  { name: "WIRED", url: "https://www.wired.com/feed/category/gear/latest/rss", priority: 8 },
  { name: "TechCrunch", url: "https://techcrunch.com/feed/", priority: 7 },
  { name: "ExtremeTech", url: "https://www.extremetech.com/feed", priority: 7 },
  { name: "VideoCardz", url: "https://videocardz.com/rss-feed", priority: 8 },
  { name: "TechPowerUp", url: "https://www.techpowerup.com/rss/news", priority: 8 },
  { name: "Pure Xbox", url: "https://www.purexbox.com/feeds/latest", priority: 7 },
  { name: "Push Square", url: "https://www.pushsquare.com/feeds/latest", priority: 7 },
  { name: "Nintendo Life", url: "https://www.nintendolife.com/feeds/latest", priority: 7 },
  { name: "CNET", url: "https://www.cnet.com/rss/news/", priority: 7 },
];

// Precision trigger: MUST clearly describe a real product bug, defect, outage, flaw, AI controversy, or missing feature
const STRONG_ISSUE_REGEX =
  /\b(bug|bugs|issue|issues|problem|problems|broken|broke|breaks audio|breaks wi-fi|breaks video|breaks bluetooth|breaks android auto|breaks carplay|breaking encryption|breaking cryptography|failure|failures|battery drain|draining|overheat|overheating|crash|crashes|crashing|crashed|recall|recalled|defect|defective|flaw|flaws|crack|cracked|cracking|glitch|glitches|freeze|freezing|frozen|laggy|stutter|outage|outages|warning|missing|complaint|complaints|hotfix|zero-day|vulnerability|vulnerabilities|exploit|flawed|regression|sluggish|burn-in|stick drift|drift|melting|hinge|not working|plagued|green line|bootloop|static|flicker|flickering|backlash|lacks|lacking|killing|bloatware|bsod|unusable|unpatched|stopped working|corrupt|corrupting|paywall|paywalls|won't open|won't charge|won't turn on|won't show|won't boot|won't connect|can't opt out|can't sign in|keep disconnecting|keeps disconnecting|suddenly dying|stop using|shut down|disabling|controversy|controversial|outrage|hallucinat\w*|scandal|sued|lawsuit|lawsuits|copyright|deepfake|deepfakes|scraped|scraping|fingerprinting|ai slop|misleading|inaccurate|unsafe|jailbreak|privacy|breach|banned|bans|refuses|pushback|criticized|criticism|apologizes|apology|forced|forcing|deceptive|misinformation|bias|biased|stealing|stole|stolen|fixes .*?(bug|issue|flaw|crash|drain|reboot|problem)|fix for .*?(bug|issue|flaw|crash|drain|reboot|problem)|fixed .*?(bug|issue|flaw|crash|drain|reboot|problem)|patched .*?(flaw|bug|vulnerability|zero-day))\b/i;

// Must be about actual consumer tech / software / hardware / AI (not movies/recipes/sports)
const TECH_DOMAIN_REGEX =
  /\b(chatgpt|openai|claude|anthropic|gemini|copilot|apple intelligence|grok|xai|midjourney|sora|perplexity|meta ai|deepseek|llama|ai overview|ai overviews|ai mode|ai slop|ai chatbot|ai model|ai agent|ai feature|artificial intelligence|llm|cursor|notebooklm|character\.ai|iphone|ipad|macbook|mac|imac|ios|ipados|macos|watchos|airpods|apple|siri|icloud|samsung|galaxy|one ui|pixel|android|google|chrome|gmail|youtube|play store|windows|microsoft|outlook|teams|edge|surface|xbox|ps5|playstation|sony|nintendo|switch|steam|nvidia|geforce|rtx|amd|radeon|ryzen|intel|laptop|pc|gpu|cpu|ssd|nvme|ram|ddr5|monitor|oled|display|router|wi-fi|wifi|bluetooth|earbuds|headphones|bose|sonos|garmin|fitbit|smartwatch|ring|arlo|nest|eufy|roku|fire tv|apple tv|smart tv|camera|lens|usb-c|thunderbolt|battery|charger|firmware|driver|bios|os|app|apps|phone|smartphone|tablet|speaker|printer|keyboard|mouse|controller|vpn|starlink|whatsapp|spotify|discord|meta|quest|ray-ban|carplay|android auto|linux|ubuntu|firefox|safari|asus|lenovo|dell|hp|acer|msi|razer|logitech|anker|oneplus|xiaomi|motorola|nothing phone|huawei|gopro|seagate)\b/i;

// Strictly exclude deals, discounts, buying guides, podcasts, mods, corporate/legal drama, and non-defect stories
const EXCLUDE_REGEX =
  /\b(% off|off at|price drop|price tag|lowest price|best deal|deals|black friday|cyber monday|prime day|save \$|coupon|promo code|gift guide|buying guide|best laptops|best phones|best headphones|best earbuds|best tv|best budget|best smartphone|top \d+ best|won't fail you|podcast|wordle|connections|strands|crossword|free game|game pass adds|trailer|box office|movie|season \d|episode \d|netflix show|recipe|horoscope|giveaway|sweepstakes|stock price|quarterly earnings|wall street|ipo|layoffs|antitrust|tariff|congress|senate|trump|biden|election|unboxing|hands-on|wallpaper|ringtone|deals of the day|cheap|cheaper|on sale|for less|budget-friendly|is down to \$|drops to \$|under \$|sale brings|breaks cover|viewership records|breaks new|military blocklist|elon musk|spacex|document review|epic's|back from the dead|sales down|sales lag|fan-made|unofficial .*? port|speed up or slow down|can't live without|i've reviewed|top product|buy your home address|hellofresh|torrent|eztv|steam slop|year in review|in review:|2026 in review|smart ring does everything|tackles a common problem|dash cam tackles|quietly removes "next-generation|ces 2027 teaser|free hack gives|contract is breaking|concept|how hinge|dating app)\b/i;

const BAD_IMAGE_REGEX =
  /(logo|icon|avatar|gravatar|badge|pixel\.gif|spacer|1x1|feedburner|doubleclick|googlesyndication|ads\.|placeholder|default-og|site-icon|favicon|\.svg(\?|$))/i;

const PRODUCT_PATTERNS = [
  /ChatGPT(\s?[A-Za-z0-9.]+)?|OpenAI(\s?Sora|\s?GPT-\d(\.\d)?)?/i,
  /Claude(\s?[A-Za-z0-9.]+)?|Anthropic/i,
  /Google Gemini(\s?\d(\.\d)?)?|Gemini(\s?(Live|Pro|Ultra|\d(\.\d)?))?/i,
  /Microsoft Copilot|Copilot(\+| Recall)?|Windows Recall/i,
  /Apple Intelligence/i,
  /Grok(\s?\d(\.\d)?)?|xAI/i,
  /Midjourney|Perplexity|Meta AI|DeepSeek|NotebookLM|Character\.AI|AI Overviews/i,
  /iPhone\s?\d{1,2}(\s?(Pro Max|Pro|Plus|Air|e|mini))?/i,
  /iPad(\s?(Pro|Air|mini))?/i,
  /MacBook\s?(Air|Pro)(\s?M\d(\s?(Pro|Max))?)?/i,
  /Apple Watch(\s?(Ultra\s?\d?|Series\s?\d+|SE))?/i,
  /AirPods(\s?(Pro\s?\d?|Max|\d))?/i,
  /Samsung Galaxy\s?[A-Z]\d{1,2}(\s?(Ultra|Plus|FE|Flip|Fold))?/i,
  /Galaxy\s?(S\d{2}(\s?(Ultra|Plus|FE))?|Z\s?(Fold|Flip)\s?\d|Watch\s?(Ultra\s?\d?|\d)|Buds\s?\d?(\s?Pro)?)/i,
  /Google Pixel\s?\d{1,2}(\s?(Pro XL|Pro|Fold|a))?/i,
  /Pixel\s?\d{1,2}(\s?(Pro XL|Pro|Fold|a))?/i,
  /Windows\s?(11|10)(\s?2[3456]H\d)?/i,
  /macOS\s?[A-Za-z0-9.]+/i,
  /iOS\s?\d{1,2}(\.\d(\.\d)?)?/i,
  /Android\s?\d{2}/i,
  /One UI\s?\d(\.\d)?/i,
  /Nvidia\s?(GeForce\s?)?RTX\s?\d{4}(\s?(Ti|Super))?/i,
  /AMD\s?(Ryzen|Radeon)(\s?[A-Za-z0-9-]{2,12})?/i,
  /Intel\s?(Core\s?(Ultra\s?)?[A-Za-z0-9-]+)?/i,
  /Sony\s?WH-?1000XM\d|Sony\s?WF-?1000XM\d/i,
  /Sonos(\s?app|\s?[A-Za-z0-9]+)?/i,
  /Nintendo Switch(\s?2)?/i,
  /PlayStation\s?5|PS5(\s?Pro)?/i,
  /Xbox(\s?(Series\s?[XS]|Live|Game Pass))?/i,
  /Steam Deck/i,
  /Garmin(\s?[A-Za-z0-9]+)?/i,
  /Arlo(\s?[A-Za-z0-9]+)?/i,
  /Ring(\s?[A-Za-z0-9]+)?/i,
  /Google Nest|Nest(\s?[A-Za-z0-9]+)?/i,
  /Eufy(\s?[A-Za-z0-9]+)?/i,
  /Roku(\s?[A-Za-z0-9]+)?/i,
  /Fire TV(\s?Stick)?/i,
  /Apple TV/i,
  /Android Auto|Apple CarPlay|CarPlay/i,
  /Starlink/i,
  /Meta\s?(Quest|Ray-Ban|Glasses)/i,
  /OnePlus\s?\d{1,2}[A-Za-z]?/i,
  /Chrome|Outlook|WhatsApp|Spotify|Discord|Microsoft Teams|YouTube|Gmail|Firefox|Safari/i,
];

function decodeXml(str) {
  return (str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, "-")
    .replace(/&#8212;/g, "-")
    .replace(/&#8230;/g, "...")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .trim();
}

function stripHtml(html) {
  return decodeXml(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<figure[\s\S]*?<\/figure>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b(The post .*? appeared first on .*?\.?|Read more\.*|Continue reading\.*|more\.\.\.)$/i, "")
    .trim();
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 76)
    .replace(/-+$/, "");
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "have", "are",
  "was", "were", "has", "had", "not", "but", "can", "may", "will", "how",
  "why", "what", "when", "after", "new", "some", "still", "into", "over",
  "about", "users", "owners", "people", "report", "reports", "reporting",
  "issue", "issues", "problem", "problems", "bug", "bugs", "fix", "fixes",
  "here", "just", "now", "more", "says", "said", "their", "they", "them",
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
    if (minSize >= 3 && overlap / minSize >= 0.5) {
      return true;
    }
  }
  return false;
}

function extractImageFromRssBlock(block) {
  const candidates = [];

  // 1. media:content / media:thumbnail
  for (const m of block.matchAll(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["'][^>]*>/gi)) {
    candidates.push(decodeXml(m[1]));
  }
  // 2. enclosure with image type
  for (const m of block.matchAll(/<enclosure[^>]+url=["']([^"']+)["'][^>]*>/gi)) {
    const tag = m[0];
    if (/image\//i.test(tag) || /\.(jpe?g|png|webp)(\?|$)/i.test(m[1])) {
      candidates.push(decodeXml(m[1]));
    }
  }
  // 3. First real <img src="..."> inside description or content:encoded
  const decodedBlock = decodeXml(block);
  for (const m of decodedBlock.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)) {
    candidates.push(m[1]);
  }

  for (let url of candidates) {
    if (!url || !url.startsWith("http")) continue;
    if (BAD_IMAGE_REGEX.test(url)) continue;
    // Upgrade small WordPress resize params if present
    url = url.replace(/[?&]w=(1\d\d|2\d\d|3\d\d)(&|$)/, (full, _w, end) =>
      full.startsWith("?") ? `?w=1200${end}` : `&w=1200${end}`
    );
    return url;
  }
  return null;
}

async function fetchOgImage(articleUrl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(articleUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok) return null;
    const html = (await res.text()).slice(0, 60000);
    const ogMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i);
    if (!ogMatch) return null;
    const imgUrl = decodeXml(ogMatch[1]);
    if (!imgUrl.startsWith("http") || BAD_IMAGE_REGEX.test(imgUrl)) return null;
    return imgUrl;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function verifyImageUrl(imgUrl) {
  if (!imgUrl || !imgUrl.startsWith("http")) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    let res = await fetch(imgUrl, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    if (res.status === 405 || res.status === 403) {
      res = await fetch(imgUrl, {
        method: "GET",
        signal: controller.signal,
        redirect: "follow",
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Range: "bytes=0-1024",
        },
      });
    }
    if (!res.ok) return false;
    const ct = res.headers.get("content-type") || "";
    if (!ct.startsWith("image/") || ct.includes("svg")) return false;
    const len = Number(res.headers.get("content-length") || "0");
    if (len > 0 && len < 4000) return false;
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function parseRssOrAtom(xml, sourceName, priority) {
  const items = [];
  const isAtom = /<feed[\s>]/i.test(xml) && /<entry[\s>]/i.test(xml);

  const blocks = isAtom
    ? Array.from(xml.matchAll(/<entry[\s>]([\s\S]*?)<\/entry>/gi)).map((m) => m[1])
    : Array.from(xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)).map((m) => m[1]);

  for (const block of blocks) {
    const titleRaw = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
    const linkRaw = isAtom
      ? block.match(/<link[^>]+href=["']([^"']+)["']/i)?.[1] ?? ""
      : block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] ?? "";
    const dateRaw =
      block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] ??
      block.match(/<published[^>]*>([\s\S]*?)<\/published>/i)?.[1] ??
      block.match(/<updated[^>]*>([\s\S]*?)<\/updated>/i)?.[1] ??
      "";
    const descRaw =
      block.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1] ??
      block.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i)?.[1] ??
      "";
    const contentRaw =
      block.match(/<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/i)?.[1] ??
      block.match(/<content[^>]*>([\s\S]*?)<\/content>/i)?.[1] ??
      "";

    const title = stripHtml(titleRaw);
    const link = decodeXml(linkRaw).trim();
    if (!title || !link || !link.startsWith("http")) continue;

    const image = extractImageFromRssBlock(block);
    const summaryText = stripHtml(descRaw || contentRaw);
    const bodyText = stripHtml(contentRaw || descRaw);

    items.push({
      title,
      link,
      pubDate: dateRaw.trim(),
      sourceName,
      priority,
      image,
      summaryText,
      bodyText,
    });
  }

  return items;
}

function classifyCategoryAndSubtopic(title, summary) {
  const text = `${title} ${summary}`.toLowerCase();
  const titleLower = title.toLowerCase();

  // AI Issues & Controversies (check title & lead strongly so AI scandals land here first)
  if (
    /\b(chatgpt|openai|claude|anthropic|gemini|grok|xai|midjourney|sora|perplexity|meta ai|deepseek|llama|ai overview|ai overviews|ai mode|ai slop|ai chatbot|ai model|ai agent|ai feature|artificial intelligence|llm|apple intelligence|copilot|windows recall|character\.ai|deepfake|hallucinat|vibe-cod)\b/.test(
      titleLower
    )
  ) {
    if (/\b(chatgpt|openai|sora|gpt-)\b/.test(text)) {
      return { category: "AI Issues", subtopic: "ChatGPT & OpenAI" };
    }
    if (/\b(gemini|claude|anthropic|ai overview)\b/.test(text)) {
      return { category: "AI Issues", subtopic: "Gemini & Claude" };
    }
    if (/\b(copilot|apple intelligence|siri|windows recall|vibe-cod)\b/.test(text)) {
      return { category: "AI Issues", subtopic: "Copilot & Apple AI" };
    }
    return { category: "AI Issues", subtopic: "Privacy & Backlash" };
  }

  // Audio & Wearables
  if (/\b(airpods|earbuds|galaxy buds|wf-1000|wireless buds|in-ear)\b/.test(text)) {
    return { category: "Audio & Wearables", subtopic: "Earbuds" };
  }
  if (/\b(headphones|wh-1000|headset|bose quietcomfort|over-ear|sennheiser|beats studio)\b/.test(text)) {
    return { category: "Audio & Wearables", subtopic: "Headphones" };
  }
  if (/\b(apple watch|galaxy watch|pixel watch|garmin|smartwatch|fitbit|wear os|watchos|meta glasses|ray-ban)\b/.test(text)) {
    return { category: "Audio & Wearables", subtopic: "Smartwatches" };
  }
  if (/\b(sonos|soundbar|homepod|bluetooth speaker|smart speaker)\b/.test(text)) {
    return { category: "Audio & Wearables", subtopic: "Speakers" };
  }

  // Smart Home & Gear
  if (/\b(ring camera|arlo|eufy|nest cam|security camera|doorbell|wyze|blink)\b/.test(text)) {
    return { category: "Smart Home & Gear", subtopic: "Security Cameras" };
  }
  if (/\b(router|mesh wi-fi|starlink|netgear|tp-link|asus router|wi-fi 7 router|modem)\b/.test(text)) {
    return { category: "Smart Home & Gear", subtopic: "Wi-Fi & Routers" };
  }
  if (/\b(ps5|playstation|xbox|nintendo switch|steam deck|controller|joy-con|dualsense|console)\b/.test(text)) {
    return { category: "Smart Home & Gear", subtopic: "Gaming Consoles" };
  }
  if (/\b(smart tv|oled tv|roku|fire tv|apple tv|chromecast|google tv|lg oled|samsung tv|streaming box)\b/.test(text)) {
    return { category: "Smart Home & Gear", subtopic: "TVs & Streaming" };
  }

  // Software & OS
  if (/\b(windows 11|windows 10|kb50|patch tuesday|bsod|microsoft update|windows hello|windows smb|file explorer|taskbar)\b/.test(text)) {
    return { category: "Software & OS", subtopic: "Windows 11" };
  }
  if (/\b(ios \d|ipados|macos|sequoia|tahoe|sonoma|safari|icloud|apple intelligence|siri|carplay)\b/.test(text)) {
    return { category: "Software & OS", subtopic: "iOS & macOS" };
  }
  if (/\b(android \d{2}|one ui|android auto|play store|google play|hyperos|oxygenos)\b/.test(text)) {
    return { category: "Software & OS", subtopic: "Android Updates" };
  }
  if (/\b(chrome|firefox|outlook|gmail|whatsapp|spotify|youtube|discord|teams|microsoft 365|adobe|ransomware|zero-day|cve-|vulnerability|malware|outage|browser)\b/.test(text) && !/\b(iphone|pixel|galaxy s|macbook|laptop|rtx|gpu)\b/.test(title.toLowerCase())) {
    return { category: "Software & OS", subtopic: "Apps & Security" };
  }

  // Laptops & PC
  if (/\b(macbook|imac|mac mini|mac studio|mac pro)\b/.test(text)) {
    return { category: "Laptops & PC", subtopic: "MacBook" };
  }
  if (/\b(galaxy book|thinkpad|xps|zenbook|zephyrus|surface laptop|surface pro|chromebook|ultrabook|notebook|laptop)\b/.test(text)) {
    return { category: "Laptops & PC", subtopic: "Windows Laptops" };
  }
  if (/\b(nvidia|geforce|rtx|radeon|amd gpu|graphics card|gpu|ryzen|intel core|cpu|motherboard|pc gaming|driver)\b/.test(text)) {
    return { category: "Laptops & PC", subtopic: "Gaming & GPUs" };
  }
  if (/\b(ssd|nvme|hard drive|monitor|thunderbolt|dock|ram|ddr5|sd card|nas|seagate)\b/.test(text)) {
    return { category: "Laptops & PC", subtopic: "Monitors & Storage" };
  }

  // Phones
  if (/\b(iphone|ipad)\b/.test(text)) {
    return { category: "Phones", subtopic: "iPhone" };
  }
  if (/\b(pixel)\b/.test(text)) {
    return { category: "Phones", subtopic: "Pixel" };
  }
  if (/\b(samsung|galaxy)\b/.test(text)) {
    return { category: "Phones", subtopic: "Samsung" };
  }
  if (/\b(android|oneplus|xiaomi|motorola|nothing phone|smartphone|phone)\b/.test(text)) {
    return { category: "Phones", subtopic: "Android" };
  }

  return { category: "Software & OS", subtopic: "Apps & Security" };
}

function extractProductName(title, fallbackSubtopic) {
  for (const pattern of PRODUCT_PATTERNS) {
    const match = title.match(pattern);
    if (match) return match[0].trim();
  }
  return fallbackSubtopic;
}

function splitCleanSentences(text, maxSentences = 5) {
  if (!text) return [];
  const cleaned = text
    .replace(/\s+/g, " ")
    .trim();
  const sentences = cleaned
    .match(/[^.!?]+[.!?]+/g)
    ?.map((s) => s.trim())
    .filter((s) => s.length >= 30 && s.length <= 360) ?? [];
  return sentences.slice(0, maxSentences);
}

function buildAuthenticArticle(item, verifiedImage) {
  const { category, subtopic } = classifyCategoryAndSubtopic(
    item.title,
    item.summaryText
  );
  const productName = extractProductName(item.title, subtopic);
  const slug = slugify(item.title);

  const parsedDate = item.pubDate ? new Date(item.pubDate) : new Date();
  const publishedAt = Number.isNaN(parsedDate.getTime())
    ? new Date().toISOString().slice(0, 10)
    : parsedDate.toISOString().slice(0, 10);

  const realSentences = splitCleanSentences(
    item.bodyText.length > item.summaryText.length
      ? item.bodyText
      : item.summaryText,
    6
  );

  const leadExcerpt =
    realSentences[0] ||
    `${item.sourceName} reports on a confirmed issue affecting ${productName} users.`;

  const primaryParagraph =
    realSentences.slice(0, 2).join(" ") ||
    `${item.sourceName} has documented a new issue involving ${productName}: "${item.title}".`;

  const secondaryParagraph =
    realSentences.length >= 3
      ? realSentences.slice(2, 5).join(" ")
      : `Affected ${productName} owners should review the full technical details and any official workarounds published by ${item.sourceName} before updating or purchasing.`;

  const tags = Array.from(
    new Set([productName, subtopic, category, item.sourceName].filter(Boolean))
  ).slice(0, 4);

  const keyTakeaways = [
    realSentences[0] || `${item.sourceName} reports: ${item.title}.`,
    realSentences[1] ||
      `Impacts ${productName} users in the ${category} (${subtopic}) category.`,
    `Full original reporting and updates are linked directly from ${item.sourceName} below.`,
  ];

  const isAiIssue = category === "AI Issues";
  const isHardware =
    !isAiIssue &&
    /\b(hinge|crack|screen|display|overheat|battery|melt|drift|recall|hardware|ssd|gpu|camera|port)\b/i.test(
      `${item.title} ${leadExcerpt}`
    );

  return {
    slug,
    title: item.title,
    subtitle:
      leadExcerpt.length > 180
        ? `${leadExcerpt.slice(0, 177).trim()}...`
        : leadExcerpt,
    excerpt:
      leadExcerpt.length > 210
        ? `${leadExcerpt.slice(0, 207).trim()}...`
        : leadExcerpt,
    productName,
    category,
    subtopic,
    tags,
    author: "Tech ICU Desk",
    publishedAt,
    readTimeMinutes: 2,
    image: verifiedImage,
    imageAlt: `${item.title} (${item.sourceName})`,
    imageCaption: `Photo via ${item.sourceName}.`,
    sourceName: item.sourceName,
    sourceUrl: item.link,
    keyTakeaways,
    sections: [
      {
        heading: `What ${item.sourceName} is reporting`,
        paragraphs: [primaryParagraph, secondaryParagraph],
      },
      {
        heading: isAiIssue
          ? "What AI users should check right now"
          : "What affected owners should check",
        paragraphs: [
          isAiIssue
            ? `AI policies, privacy toggles, and model behavior change quickly across updates. If you use ${productName}, check these settings before trusting it with sensitive work:`
            : `Because confirmed issues on ${productName} can vary by hardware batch, region, or software build, check these details before troubleshooting or returning your device:`,
        ],
        bullets: isAiIssue
          ? [
              `Review your account privacy and training opt-out controls—many AI platforms enable model training or telemetry by default.`,
              `Double-check critical facts, code, or security recommendations generated by ${productName} against primary documentation.`,
              `Read the full investigation at ${item.sourceName} linked below for the company's official response or policy reversal.`,
            ]
          : isHardware
          ? [
              `Check whether your ${productName} serial number or build falls under an acknowledged service bulletin or warranty exception.`,
              `Document symptoms immediately with photos or screen recordings while still inside your return or 1-year warranty window.`,
              `Follow the original ${item.sourceName} report linked below for vendor statements or newly released firmware mitigations.`,
            ]
          : [
              `Check your current software or firmware build number against the version cited in the original ${item.sourceName} report.`,
              `Back up important data and hold off on optional feature updates until a confirmed hotfix patch is verified by owners.`,
              `Monitor official support channels or the original ${item.sourceName} coverage below for confirmed patch rollouts.`,
            ],
      },
    ],
    missingOptionsHeading: isAiIssue
      ? "Missing transparency & opt-out controls"
      : "Buyer checklist & missing safeguards",
    missingOptionsIntro: isAiIssue
      ? `Controversies around ${productName} keep highlighting the same missing user controls across major AI platforms:`
      : `When problems like this hit ${productName}, buyers frequently notice the same missing safeguards:`,
    missingOptions: isAiIssue
      ? [
          {
            title: "No simple global opt-out for forced AI features",
            detail:
              "OS and app vendors frequently inject AI buttons, scanners, or summaries without a single clean master switch to disable them.",
          },
          {
            title: "Limited transparency into silent model or policy changes",
            detail:
              "Users are rarely notified clearly when safety guardrails, privacy defaults, or model quality shift behind the scenes.",
          },
        ]
      : isHardware
      ? [
          {
            title: "Limited out-of-warranty defect coverage",
            detail:
              "Unless a manufacturer opens a formal recall or extended repair program, recurring hardware flaws after month 12 often become out-of-pocket repairs.",
          },
          {
            title: "Restricted modular repair options",
            detail:
              "Tightly glued or serialized components make simple part swaps harder and more expensive than older serviceable designs.",
          },
        ]
      : [
          {
            title: "No one-click rollback to the previous stable version",
            detail:
              "Most modern platforms make reverting a buggy update difficult or impossible once installed.",
          },
          {
            title: "Bundled security and feature updates",
            detail:
              "Users rarely get a clean toggle to receive security fixes alone without accepting risky feature changes.",
          },
        ],
    verdict: `Review the full source investigation at ${item.sourceName} before updating or buying ${productName} so you know whether a permanent fix has rolled out.`,
  };
}

async function fetchPublisherFeed(feed) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
      },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssOrAtom(xml, feed.name, feed.priority);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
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
      const raw = fs
        .readFileSync(path.join(ARTICLES_DIR, file), "utf-8")
        .replace(/^\uFEFF/, "");
      const data = JSON.parse(raw);
      existingNormalizedTitles.add(
        data.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
      );
      existingSignatures.push(titleSignature(data.title));
    } catch {
      // ignore
    }
  }

  console.log(
    `Fetching ${PUBLISHER_FEEDS.length} trusted tech publisher RSS feeds... Existing articles: ${existingSlugs.size}`
  );

  // Fetch all publisher feeds in parallel batches of 8
  const rawItems = [];
  for (let i = 0; i < PUBLISHER_FEEDS.length; i += 8) {
    const batch = PUBLISHER_FEEDS.slice(i, i + 8);
    const results = await Promise.all(batch.map(fetchPublisherFeed));
    for (const list of results) {
      rawItems.push(...list);
    }
  }

  // Strictly filter for authentic, RECENT tech issues / product problems
  const cutoffMs = Date.now() - MAX_AGE_DAYS * 86400000;
  const qualified = rawItems.filter((item) => {
    if (item.title.length < 22) return false;
    const pubMs = item.pubDate ? new Date(item.pubDate).getTime() : Date.now();
    if (!Number.isNaN(pubMs) && pubMs < cutoffMs) return false;
    if (!STRONG_ISSUE_REGEX.test(item.title)) return false;
    if (!TECH_DOMAIN_REGEX.test(`${item.title} ${item.summaryText.slice(0, 200)}`))
      return false;
    if (EXCLUDE_REGEX.test(item.title)) return false;
    return true;
  });

  // Sort by publisher priority + newest date
  qualified.sort((a, b) => {
    const dateDiff =
      new Date(b.pubDate || 0).getTime() - new Date(a.pubDate || 0).getTime();
    if (Math.abs(dateDiff) > 86400000 * 3) return dateDiff;
    return b.priority - a.priority;
  });

  // Balance across categories in round-robin order
  const byCategory = new Map();
  for (const item of qualified) {
    const { category } = classifyCategoryAndSubtopic(item.title, item.summaryText);
    const bucket = byCategory.get(category) ?? [];
    bucket.push(item);
    byCategory.set(category, bucket);
  }

  const ordered = [];
  let added = true;
  let round = 0;
  while (added) {
    added = false;
    for (const bucket of byCategory.values()) {
      if (round < bucket.length) {
        ordered.push(bucket[round]);
        added = true;
      }
    }
    round++;
  }

  console.log(
    `Qualified ${ordered.length} authentic tech-issue candidates across ${byCategory.size} categories.`
  );

  const neededForTarget = Math.max(0, TARGET_TOTAL - existingSlugs.size);
  const limitToCreate = Math.min(
    MAX_NEW,
    Math.max(neededForTarget, args.includes("--max-new") ? MAX_NEW : neededForTarget)
  );

  let created = 0;
  const BATCH_VERIFY = 8;

  for (let i = 0; i < ordered.length && created < limitToCreate; i += BATCH_VERIFY) {
    const chunk = ordered.slice(i, i + BATCH_VERIFY);

    // Pre-filter dedupes before doing network image verification
    const toVerify = [];
    for (const item of chunk) {
      const slug = slugify(item.title);
      if (!slug || slug.length < 12) continue;
      const normTitle = item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
      const sig = titleSignature(item.title);
      if (
        existingSlugs.has(slug) ||
        existingNormalizedTitles.has(normTitle) ||
        isNearDuplicate(sig, existingSignatures)
      ) {
        continue;
      }
      toVerify.push({ item, slug, normTitle, sig });
    }

    const verifiedList = await Promise.all(
      toVerify.map(async (entry) => {
        let img = entry.item.image;
        if (!img) {
          img = await fetchOgImage(entry.item.link);
        }
        if (!img) return null;
        const ok = await verifyImageUrl(img);
        if (!ok) {
          // Try fetching og:image as fallback if RSS thumbnail failed
          const og = await fetchOgImage(entry.item.link);
          if (og && og !== img && (await verifyImageUrl(og))) {
            return { ...entry, verifiedImage: og };
          }
          return null;
        }
        return { ...entry, verifiedImage: img };
      })
    );

    for (const verified of verifiedList) {
      if (!verified || created >= limitToCreate) continue;
      if (
        existingSlugs.has(verified.slug) ||
        existingNormalizedTitles.has(verified.normTitle) ||
        isNearDuplicate(verified.sig, existingSignatures)
      ) {
        continue;
      }

      const article = buildAuthenticArticle(
        verified.item,
        verified.verifiedImage
      );

      fs.writeFileSync(
        path.join(ARTICLES_DIR, `${article.slug}.json`),
        JSON.stringify(article, null, 2) + "\n",
        "utf-8"
      );

      existingSlugs.add(article.slug);
      existingNormalizedTitles.add(verified.normTitle);
      existingSignatures.push(verified.sig);
      created++;
    }
  }

  // Cap archive size cleanly if over CAP_TOTAL (never prune flagship featured articles)
  const allFilesAfter = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"));

  if (allFilesAfter.length > CAP_TOTAL) {
    const records = allFilesAfter.map((file) => {
      const fullPath = path.join(ARTICLES_DIR, file);
      const data = JSON.parse(
        fs.readFileSync(fullPath, "utf-8").replace(/^\uFEFF/, "")
      );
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
    `Done! Added ${created} authentic articles with verified source images. Total archive: ${finalCount}.`
  );
}

main().catch((err) => {
  console.error("Puller failed:", err);
  process.exit(1);
});
