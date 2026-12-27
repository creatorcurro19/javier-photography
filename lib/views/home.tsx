import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import GalleryTrustStrip from "@/components/home/GalleryTrustStrip";
import CollectorFavorites from "@/components/home/CollectorFavorites";
import CollectionsOverview from "@/components/home/CollectionsOverview";
import CraftAndArtistSection from "@/components/home/CraftAndArtistSection";
import CollectorSignup from "@/components/ui/CollectorSignup";
import JsonLd from "@/components/seo/JsonLd";
import type { SiteLang } from "@/lib/i18n-helpers";
import { buildPageMetadata } from "@/lib/metadata";
import {
  getCollectorFavoritesData,
  getCollectionsOverviewData,
  getHeroSlidesData,
} from "@/lib/home-data";
import { generateHomeShowcaseSchema } from "@/lib/schema";

export function getHomeMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Fine Art Prints: Morocco, Wildlife & Tenerife | JARAL"
        : "Fotografía de Naturaleza y Láminas Fine Art | JARAL",
    description:
      lang === "en"
        ? "Sahara dunes, Marrakech light, 600mm wildlife and Tenerife landscapes by Javier Espinosa. Matte archival cotton prints (12–30 copies), shipped worldwide."
        : "Fotos de Marruecos (Sáhara y Marrakech), fauna a 600mm y paisajes de Tenerife por Javier Espinosa. Láminas en papel algodón mate de 12 a 30 copias.",
    path: "/",
    image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
  });
}

export function HomeView({ lang }: { lang: SiteLang }) {
  const heroSlides = getHeroSlidesData(lang);
  const heroSlugSet = new Set(heroSlides.map((slide) => slide.slug));
  const { items: favoriteItems, totalPrintableCount } = getCollectorFavoritesData(lang, heroSlugSet);
  const { collections, totalPhotos } = getCollectionsOverviewData();

  return (
    <>
      <JsonLd
        data={generateHomeShowcaseSchema(
          lang,
          favoriteItems.map((item) => ({
            title: item.title,
            slug: item.rawPhoto.slug,
            image: item.rawPhoto.image,
          }))
        )}
      />
      <Hero slides={heroSlides} />
      <GalleryTrustStrip />
      <CollectorFavorites
        items={favoriteItems}
        totalPrintableCount={totalPrintableCount}
      />
      <CollectionsOverview collections={collections} totalPhotos={totalPhotos} />
      <CraftAndArtistSection />
      <CollectorSignup />
    </>
  );
}
