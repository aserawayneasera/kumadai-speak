'use client';

import Script from 'next/script';
import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: { push(request: object): void };
  }
}

const ADSENSE_CLIENT = 'ca-pub-6011878067417552';
const SCRIPT_ID = 'kumaspeak-adsense-loader';
const READY_EVENT = 'kumaspeak-adsense-ready';

function markScriptLoaded(event?: Event) {
  const script = event?.currentTarget;
  if (!(script instanceof HTMLScriptElement)) return;

  script.dataset.kumaLoaded = 'true';
  window.dispatchEvent(new Event(READY_EVENT));
}

export function AdSenseScript() {
  return (
    <Script
      id={SCRIPT_ID}
      strategy="afterInteractive"
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
      onLoad={markScriptLoaded}
    />
  );
}

type AdSenseAdProps = {
  slot: string;
  label?: string;
};

export default function AdSenseAd({
  slot,
  label = 'Advertisement',
}: AdSenseAdProps) {
  const adRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    const ad = adRef.current;
    if (!ad) return;

    const requestAd = () => {
      const queue = window.adsbygoogle;
      if (ad !== adRef.current || !ad.isConnected || typeof queue?.push !== 'function') return;
      if (ad.dataset.kumaAdRequested || ad.hasAttribute('data-adsbygoogle-status')) return;

      // Mark the element before push because Google's status may arrive later.
      ad.dataset.kumaAdRequested = 'true';
      try {
        queue.push({});
      } catch {
        // An ad failure should leave the page usable.
      }
    };

    if (document.getElementById(SCRIPT_ID)?.dataset.kumaLoaded === 'true') {
      requestAd();
      return;
    }

    window.addEventListener(READY_EVENT, requestAd, { once: true });
    return () => window.removeEventListener(READY_EVENT, requestAd);
  }, [slot]);

  return (
    <section
      aria-label={label}
      className="mx-auto my-8 w-full max-w-3xl rounded-3xl border border-slate-200 bg-white/80 p-4 shadow-sm"
    >
      <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
        {label}
      </p>

      <ins
        key={slot}
        ref={adRef}
        className="adsbygoogle block min-h-[120px] w-full"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </section>
  );
}
