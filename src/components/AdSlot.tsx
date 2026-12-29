"use client";

import { useEffect, useRef } from "react";
import { adConfig } from "@/lib/ad-config";

export type AdSlotVariant = "native" | "sidebar";

interface AdSlotProps {
  slotId: string;
  variant?: AdSlotVariant;
  className?: string;
}

/**
 * Renders Adsterra's Native Banner cleanly inside Next.js App Router,
 * re-initializing properly on client-side route transitions.
 */
function NativeBannerUnit({ slotId }: { slotId: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !adConfig.nativeBannerScriptSrc) return;

    host.innerHTML = "";

    const container = document.createElement("div");
    container.id = adConfig.nativeBannerContainerId;
    host.appendChild(container);

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.src = adConfig.nativeBannerScriptSrc;
    host.appendChild(script);

    return () => {
      host.innerHTML = "";
    };
  }, [slotId]);

  return (
    <div
      ref={hostRef}
      className="min-h-[110px] w-full overflow-hidden"
    />
  );
}

/**
 * Renders Adsterra's 300x250 sync iframe banner inside an isolated srcDoc
 * iframe so `atOptions` + `document.write` execute cleanly without blocking
 * React hydration or breaking SPA navigation.
 */
function SidebarBanner300x250() {
  const key = adConfig.sidebarBannerKey;
  const src = adConfig.sidebarScriptSrc;

  const srcDoc = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body { margin: 0; padding: 0; overflow: hidden; background: transparent; display: flex; align-items: center; justify-content: center; width: 300px; height: 250px; }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${key}',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${src}"></script>
  </body>
</html>`;

  return (
    <div className="flex w-full justify-center">
      <iframe
        title="Advertisement"
        srcDoc={srcDoc}
        width={300}
        height={250}
        loading="lazy"
        scrolling="no"
        frameBorder={0}
        className="h-[250px] w-[300px] border-0 overflow-hidden"
      />
    </div>
  );
}

export function AdSlot({
  slotId,
  variant = "native",
  className = "",
}: AdSlotProps) {
  const isLive = adConfig.provider !== "none";

  if (isLive && variant === "native" && adConfig.nativeBannerScriptSrc) {
    return (
      <aside
        aria-label="Advertisement"
        data-ad-slot={slotId}
        data-ad-provider={adConfig.provider}
        className={`w-full ${className}`}
      >
        <p className="mb-1.5 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
          Advertisement
        </p>
        <NativeBannerUnit slotId={slotId} />
      </aside>
    );
  }

  if (
    isLive &&
    variant === "sidebar" &&
    adConfig.sidebarScriptSrc &&
    adConfig.sidebarBannerKey
  ) {
    return (
      <aside
        aria-label="Advertisement"
        data-ad-slot={slotId}
        data-ad-provider={adConfig.provider}
        className={`w-full ${className}`}
      >
        <p className="mb-1.5 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
          Advertisement
        </p>
        <SidebarBanner300x250 />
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
        className={`flex w-full items-center justify-center border border-neutral-200 bg-neutral-50 text-xs text-neutral-400 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-500 ${
          variant === "sidebar" ? "min-h-[250px]" : "min-h-[110px]"
        }`}
      >
        <span className="font-mono text-[10px]">{slotId}</span>
      </div>
    </aside>
  );
}
