import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@/app/globals.css";
import { cormorantGaramond, dmSans, jetbrainsMono } from "@/app/fonts";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SavedCollectionDrawer from "@/components/photo/SavedCollectionDrawer";
import CartDrawer from "@/components/cart/CartDrawer";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import PhotoProtection from "@/components/ui/PhotoProtection";
import CookieBanner from "@/components/ui/CookieBanner";
import MarketingPixels from "@/components/analytics/MarketingPixels";
import ImpressionTracker from "@/components/analytics/ImpressionTracker";
import JsonLd from "@/components/seo/JsonLd";
import { LangProvider } from "@/lib/i18n";
import type { SiteLang } from "@/lib/i18n-helpers";
import { SITE_URL } from "@/lib/metadata";
import { getAllPhotos, PHOTO_CATEGORIES } from "@/lib/photos";
import {
  generateOnlineStoreSchema,
  generatePersonSchema,
  generateWebSiteSchema,
} from "@/lib/schema";

export const sharedViewport: Viewport = {
  themeColor: "#F4F0E8",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export const adminViewport: Viewport = {
  themeColor: "#F4F0E8",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function buildRootMetadata(lang: SiteLang): Metadata {
  const isEn = lang === "en";
  const ogUrl = `${SITE_URL}/api/og?title=${encodeURIComponent(
    isEn ? "JARAL — Fine Art Prints" : "JARAL — Fotografía de Autor"
  )}&subtitle=${encodeURIComponent(
    isEn
      ? "Limited Editions by Javier Espinosa · Wildlife, Landscape & Rally"
      : "Ediciones Fine Art por Javier Espinosa · Fauna, paisaje y rally"
  )}&badge=${isEn ? "FINE%20ART%20EDITIONS" : "EDICIONES%20FINE%20ART"}&lang=${lang}`;

  return {
    metadataBase: new URL(SITE_URL),

    verification: {
      google:
        process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
        "mlxi0QGeNLmXxCnVUMclZhd9jt85PqqVvK9TFIkEDgo",
    },

    title: {
      default: isEn
        ? "JARAL | Limited Edition Fine Art Prints by Javier Espinosa"
        : "JARAL | Fotografía de Autor y Láminas Fine Art — Javier Espinosa",
      template: "%s | JARAL",
    },

    description: isEn
      ? "Wildlife at 600mm, Tenerife landscapes & natural-light architecture by Javier Espinosa. Matte cotton prints (12–30 copies), shipped unframed worldwide."
      : "Fotos de Javier Espinosa: fauna a 600mm, paisajes de Tenerife y arquitectura con luz natural. Láminas en papel algodón mate (12 a 30 copias).",

    applicationName: "JARAL",

    authors: [{ name: "Javier Espinosa Martínez" }],
    creator: "Javier Espinosa Martínez",

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      type: "website",
      locale: isEn ? "en_US" : "es_ES",
      alternateLocale: isEn ? ["es_ES", "en_GB"] : ["en_US", "en_GB"],
      siteName: "JARAL",
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: isEn
            ? "JARAL — Fine Art Editions by Javier Espinosa"
            : "JARAL — Ediciones Fine Art de Javier Espinosa",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
    },

    alternates: {
      types: {
        "application/rss+xml": `${SITE_URL}/feed.xml`,
      },
    },

    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.svg", type: "image/svg+xml" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
  };
}

export function SiteRootShell({
  lang,
  hideChrome = false,
  children,
}: {
  lang: SiteLang;
  hideChrome?: boolean;
  children: ReactNode;
}) {
  const totalWorks = getAllPhotos().length;
  const totalCategories = PHOTO_CATEGORIES.length;

  return (
    <html
      lang={lang}
      className={`${dmSans.variable} ${cormorantGaramond.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className={
          hideChrome
            ? "font-sans antialiased bg-[#0B0C0E] text-[#EBE7DF] leading-relaxed tracking-[0.015em] selection:bg-white/20 selection:text-white"
            : "font-sans antialiased bg-[#F4F0E8] text-[#161614] leading-relaxed tracking-[0.005em] selection:bg-[#8C5A3C]/20 selection:text-[#161614]"
        }
      >
        <LangProvider lang={lang}>
          {hideChrome ? (
            <main id="main-content">{children}</main>
          ) : (
            <>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2 focus:text-black font-mono text-xs uppercase"
              >
                {lang === "en"
                  ? "Skip to main content"
                  : "Saltar al contenido principal"}
              </a>
              <JsonLd
                data={[
                  generateWebSiteSchema(lang),
                  generateOnlineStoreSchema(lang),
                  generatePersonSchema(lang),
                ]}
              />
              <Navbar totalWorks={totalWorks} totalCategories={totalCategories} />
              <main id="main-content">{children}</main>
              <SavedCollectionDrawer />
              <CartDrawer />
              <WhatsAppButton />
              <PhotoProtection />
              <Footer />
              <CookieBanner />
            </>
          )}
        </LangProvider>
        <MarketingPixels />
        {!hideChrome && <ImpressionTracker />}
        {process.env.VERCEL === "1" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
