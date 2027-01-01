import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AdNetworkScript } from "@/components/AdNetworkScript";
import { getAllArticles } from "@/lib/articles";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.fullTitle,
    template: `%s — ${siteConfig.brandName}`,
  },
  description: siteConfig.description,
  verification: {
    google: "kN53oEbDtLDk8D60t7LbKsv8jecHySdLOENzTENAEG4",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('techicu-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const articles = getAllArticles();
  const tickerItems = articles.slice(0, 3).map((a) => ({
    slug: a.slug,
    title: a.title,
    category: a.category,
  }));

  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-white text-neutral-900 dark:bg-[#111111] dark:text-neutral-100">
        <div className="flex min-h-screen flex-col">
          <Header tickerItems={tickerItems} />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <AdNetworkScript />
        <Analytics />
      </body>
    </html>
  );
}
