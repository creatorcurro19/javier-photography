"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import {
  getAuthorIgnoreServerSnapshot,
  isAuthorDeviceIgnored,
  subscribeAuthorIgnore,
  syncAuthorIgnoreFromUrl,
} from "@/lib/author-ignore";
import {
  getCookieConsent,
  getCookieConsentServerSnapshot,
  subscribeCookieConsent,
} from "@/lib/cookie-consent";

/**
 * Carga píxeles de medición y atribución únicamente cuando:
 * 1) La variable pública correspondiente está configurada en Vercel,
 * 2) El visitante ha aceptado expresamente las cookies de analítica (RGPD / LSSI-CE), Y
 * 3) El dispositivo no está marcado como dispositivo del autor (`jaral_author_ignore`).
 * - NEXT_PUBLIC_GTM_ID (Google Tag Manager, ej. GTM-XXXXXXXX)
 * - NEXT_PUBLIC_GA_MEASUREMENT_ID (Google Analytics 4, ej. G-XXXXXXXXXX)
 * - NEXT_PUBLIC_META_PIXEL_ID (Meta Pixel)
 * - NEXT_PUBLIC_PINTEREST_TAG_ID (Pinterest Tag)
 * - NEXT_PUBLIC_CLARITY_ID (Microsoft Clarity — mapas de calor y grabaciones de sesión)
 */
export default function MarketingPixels() {
  useEffect(() => {
    syncAuthorIgnoreFromUrl();
  }, []);

  const consent = useSyncExternalStore(
    subscribeCookieConsent,
    getCookieConsent,
    getCookieConsentServerSnapshot
  );
  const authorIgnored = useSyncExternalStore(
    subscribeAuthorIgnore,
    isAuthorDeviceIgnored,
    getAuthorIgnoreServerSnapshot
  );

  if (consent !== "accepted" || authorIgnored) {
    return null;
  }

  const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim();
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const metaId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  const pinterestId = process.env.NEXT_PUBLIC_PINTEREST_TAG_ID?.trim();
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();

  return (
    <>
      {gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId) && (
        <>
          <Script id="gtm-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});function gtag(){window.dataLayer.push(arguments);}window.gtag=window.gtag||gtag;gtag('js',new Date());`}
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`}
            strategy="afterInteractive"
          />
        </>
      )}

      {gaId && /^[A-Z0-9-]+$/i.test(gaId) && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window['ga-disable-${gaId}']=false;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}

      {metaId && /^\d+$/.test(metaId) && (
        <Script id="meta-pixel-init" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaId}');fbq('track','PageView');`}
        </Script>
      )}

      {pinterestId && /^\d+$/.test(pinterestId) && (
        <Script id="pinterest-tag-init" strategy="afterInteractive">
          {`!function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");pintrk('load','${pinterestId}');pintrk('page');`}
        </Script>
      )}

      {clarityId && /^[a-z0-9]+$/i.test(clarityId) && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");window.clarity&&window.clarity('consent',true);`}
        </Script>
      )}
    </>
  );
}
