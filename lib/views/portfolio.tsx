import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryGalleryContent from "@/components/portfolio/CategoryGalleryContent";
import PhotoDetailContent from "@/components/portfolio/PhotoDetailContent";
import PortfolioPageContent from "@/components/portfolio/PortfolioPageContent";
import SelectedWorkContent from "@/components/portfolio/SelectedWorkContent";
import JsonLd from "@/components/seo/JsonLd";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { buildPageMetadata, buildPhotoMetadata } from "@/lib/metadata";
import {
  getAdjacentPhotos,
  getAllPhotos,
  getCategoriesWithCount,
  getFeaturedPhotos,
  getPhotoBySlug,
  getPhotosByCategory,
  getRelatedPhotos,
  isPhotoCategory,
  PHOTO_CATEGORIES,
} from "@/lib/photos";
import {
  generateBreadcrumbSchema,
  generateCategoryCollectionSchema,
  generateCollectionListSchema,
  generatePhotoSchema,
} from "@/lib/schema";
import { CATEGORY_METADATA, type PhotoCategory } from "@/types/photo";

export function getPortfolioMetadata(lang: SiteLang): Metadata {
  const total = getAllPhotos().length;
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? `Fine Art Photography Archive (${total} Works) | JARAL`
        : `Archivo de Autor: ${total} Obras y Colecciones | JARAL`,
    description:
      lang === "en"
        ? `Explore ${total} Fine Art photographs across ${PHOTO_CATEGORIES.length} themes: wildlife, volcanic landscapes, classic rally, architecture, and crafts. Prints shipped to the US.`
        : `Archivo fotográfico de Javier Espinosa Martínez: ${total} obras en ${PHOTO_CATEGORIES.length} colecciones de fauna, paisajes, rally, arquitectura y documental.`,
    path: "/portfolio",
    image: "/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg",
  });
}

export function PortfolioView({ lang }: { lang: SiteLang }) {
  const photos = getAllPhotos();
  const buckets = PHOTO_CATEGORIES.map((category) => ({
    category,
    photos: getPhotosByCategory(category),
  }));
  const breadcrumb = generateBreadcrumbSchema(
    [
      { name: lang === "en" ? "Home" : "Inicio", path: "/" },
      {
        name: lang === "en" ? "Photo Collections" : "Colecciones Fotográficas",
        path: "/portfolio",
      },
    ],
    lang
  );

  const archiveSchema = generateCollectionListSchema({
    name:
      lang === "en"
        ? `JARAL Complete Photographic Archive (${photos.length} Works)`
        : `Archivo Fotográfico Completo de JARAL (${photos.length} Obras)`,
    description:
      lang === "en"
        ? `All ${photos.length} Fine Art and documentary photographs by Javier Espinosa across wildlife, volcanic landscapes, classic rally, architecture, and crafts.`
        : `Las ${photos.length} obras fotográficas de Javier Espinosa Martínez en fauna a 600mm, paisajes de Tenerife y Sahara, rally histórico, arquitectura y documental.`,
    path: "/portfolio",
    lang,
    items: photos.map((raw) => {
      const p = getLocalizedPhoto(raw, lang);
      return {
        name: p.title,
        path: `/portfolio/${p.slug}`,
        image: p.image,
      };
    }),
  });

  return (
    <>
      <JsonLd data={[archiveSchema, breadcrumb]} />
      <PortfolioPageContent photos={photos} buckets={buckets} />
    </>
  );
}

export function getPortfolioSlugMetadata(slug: string, lang: SiteLang): Metadata {
  if (isPhotoCategory(slug)) {
    const meta = CATEGORY_METADATA[slug];
    return buildPageMetadata({
      lang,
      title: lang === "en" ? meta.seoTitleEn : meta.seoTitle,
      description: lang === "en" ? meta.seoDescriptionEn : meta.seoDescription,
      path: `/portfolio/${slug}`,
      image: meta.coverImage,
    });
  }

  const photo = getPhotoBySlug(slug);
  if (!photo) return {};
  return buildPhotoMetadata(photo, lang);
}

function CategoryGalleryServer({
  category,
  lang,
}: {
  category: PhotoCategory;
  lang: SiteLang;
}) {
  const photos = getPhotosByCategory(category);
  const categoryCounts = getCategoriesWithCount();
  const info = CATEGORY_METADATA[category];
  const breadcrumb = generateBreadcrumbSchema(
    [
      { name: lang === "en" ? "Home" : "Inicio", path: "/" },
      { name: lang === "en" ? "Photos" : "Obra", path: "/portfolio" },
      {
        name: lang === "en" ? info.titleEn : info.title,
        path: `/portfolio/${category}`,
      },
    ],
    lang
  );

  return (
    <>
      <JsonLd
        data={[generateCategoryCollectionSchema(category, photos, lang), breadcrumb]}
      />
      <CategoryGalleryContent
        category={category}
        photos={photos}
        categoryCounts={categoryCounts}
      />
    </>
  );
}

function PhotoDetailServer({ slug, lang }: { slug: string; lang: SiteLang }) {
  const photo = getPhotoBySlug(slug);
  if (!photo) notFound();

  const localizedPhoto = getLocalizedPhoto(photo, lang);
  const categoryInfo = CATEGORY_METADATA[photo.category];
  const categoryPhotos = getPhotosByCategory(photo.category);
  const relatedPhotos = getRelatedPhotos(photo);
  const { prev, next } = getAdjacentPhotos(photo);
  const totalInCat = categoryPhotos.length;

  const breadcrumb = generateBreadcrumbSchema(
    [
      { name: lang === "en" ? "Home" : "Inicio", path: "/" },
      { name: lang === "en" ? "Photos" : "Obra", path: "/portfolio" },
      {
        name:
          (lang === "en" ? categoryInfo?.titleEn : categoryInfo?.title) ??
          photo.category,
        path: `/portfolio/${photo.category}`,
      },
      { name: localizedPhoto.title, path: `/portfolio/${photo.slug}` },
    ],
    lang
  );

  return (
    <>
      <JsonLd data={[generatePhotoSchema(photo, lang), breadcrumb]} />
      <PhotoDetailContent
        rawPhoto={photo}
        categoryPhotos={categoryPhotos}
        relatedPhotos={relatedPhotos}
        prev={prev}
        next={next}
        totalInCat={totalInCat}
      />
    </>
  );
}

export function PortfolioSlugView({
  slug,
  lang,
}: {
  slug: string;
  lang: SiteLang;
}) {
  if (isPhotoCategory(slug)) {
    return <CategoryGalleryServer category={slug} lang={lang} />;
  }
  return <PhotoDetailServer slug={slug} lang={lang} />;
}

export function getSelectedWorkMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Selected Works: Wildlife, Landscape & Rally | JARAL"
        : "Obras Seleccionadas: Fauna, Paisaje y Rally | JARAL",
    description:
      lang === "en"
        ? "Curated Fine Art highlights across wildlife, volcanic landscapes, classic rally, architecture, and documentary craft. Archival prints shipped worldwide."
        : "Fotografías seleccionadas del archivo de Javier Espinosa Martínez: fauna, paisaje, automovilismo, arquitectura y fotografía documental.",
    path: "/selected-work",
    image: "/images/portfolio/paisajes-documental/cumbre-nevada-al-alba.jpg",
  });
}

export function SelectedWorkView({ lang }: { lang: SiteLang }) {
  const featuredPhotos = getFeaturedPhotos();
  const totalArchiveCount = getAllPhotos().length;
  const collectionSchema = generateCollectionListSchema({
    name: lang === "en" ? "Selected Fine Art Works" : "Obras Seleccionadas Fine Art",
    description:
      lang === "en"
        ? "Curated Fine Art photography highlights by Javier Espinosa Martínez."
        : "Selección curatorial de fotografía Fine Art y documental por Javier Espinosa Martínez.",
    path: "/selected-work",
    lang,
    items: featuredPhotos.slice(0, 24).map((raw) => {
      const p = getLocalizedPhoto(raw, lang);
      return {
        name: p.title,
        path: `/portfolio/${p.slug}`,
        image: p.image,
      };
    }),
  });

  return (
    <>
      <JsonLd
        data={[
          collectionSchema,
          generateBreadcrumbSchema(
            [
              { name: lang === "en" ? "Home" : "Inicio", path: "/" },
              {
                name: lang === "en" ? "Selected Works" : "Obras Seleccionadas",
                path: "/selected-work",
              },
            ],
            lang
          ),
        ]}
      />
      <SelectedWorkContent
        featuredPhotos={featuredPhotos}
        totalArchiveCount={totalArchiveCount}
      />
    </>
  );
}
