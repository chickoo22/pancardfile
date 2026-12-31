"use client";
import { useSyncExternalStore } from "react";
import Script from "next/script";
import { getConsentSnapshot, subscribeConsent } from "@/components/DpdpBanner";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";

export default function Analytics() {
  const consent = useSyncExternalStore(subscribeConsent, getConsentSnapshot, () => "ssr");

  if (!GA_ID || consent !== "accepted") {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
