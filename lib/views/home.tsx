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
import { generateHomeShowcaseSchema, generateOnlineStoreSchema, generateWebSiteSchema } from "@/lib/schema";

export function getHomeMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Wildlife & Landscape Fine Art Photography Prints | JARAL"
        : "Fotografía de Naturaleza y Láminas Fine Art | JARAL",
    description:
      lang === "en"
        ? "Wildlife at 600mm, Tenerife landscapes and classic rally by Javier Espinosa. Matte archival cotton prints (12–30 copies), shipped unframed worldwide."
        : "Fotos de naturaleza de Javier Espinosa: fauna a 600mm, paisajes de Tenerife y rally clásico. Láminas numeradas (12 a 30 copias) en papel algodón mate.",
    path: "/",
    image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
  });
}

export function HomeView({ lang }: { lang: SiteLang }) {
  const heroSlides = getHeroSlidesData(lang);
  const { items: favoriteItems, totalPrintableCount } = getCollectorFavoritesData(lang);
  const { collections, totalPhotos } = getCollectionsOverviewData();

  return (
    <>
      <JsonLd
        data={[
          generateWebSiteSchema(lang),
          generateOnlineStoreSchema(lang),
          generateHomeShowcaseSchema(
            lang,
            favoriteItems.map((item) => ({
              title: item.title,
              slug: item.rawPhoto.slug,
              image: item.rawPhoto.image,
            }))
          ),
        ]}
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
