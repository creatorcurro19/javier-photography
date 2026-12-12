import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import CuadernoPageContent from "@/components/stories/CuadernoPageContent";
import CuadernoPostContent from "@/components/stories/CuadernoPostContent";
import StoriesPageContent from "@/components/stories/StoriesPageContent";
import { getAllCuadernoPosts, getCuadernoPostBySlug } from "@/data/cuaderno";
import { getLocalizedCuadernoPost } from "@/data/site-config";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { buildPageMetadata } from "@/lib/metadata";
import { getAllPhotos, getPhotosWithStory } from "@/lib/photos";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateCollectionListSchema,
} from "@/lib/schema";

export function getCuadernoMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Field Journal: Wildlife, Landscape & Rally Notes | JARAL"
        : "Cuaderno de Campo: Naturaleza, Fauna y Rally | JARAL",
    description:
      lang === "en"
        ? "Field notes and stories behind 600mm wildlife encounters, Tenerife mountain light, and classic rally service parks by Javier Espinosa."
        : "Cuaderno y artículos de Javier Espinosa Martínez: notas de campo sobre fotografía de naturaleza, paisaje en Tenerife, rally histórico y oficios.",
    path: "/cuaderno",
    image: "/images/portfolio/fauna-naturaleza/cuervo-canario-ante-las-cumbres.jpg",
  });
}

export function CuadernoView({ lang }: { lang: SiteLang }) {
  const posts = getAllCuadernoPosts();
  const stories = getPhotosWithStory();

  return (
    <>
      <JsonLd
        data={generateBreadcrumbSchema(
          [
            { name: lang === "en" ? "Home" : "Inicio", path: "/" },
            { name: lang === "en" ? "Journal" : "Cuaderno", path: "/cuaderno" },
          ],
          lang
        )}
      />
      <CuadernoPageContent posts={posts} stories={stories} />
    </>
  );
}

export function getCuadernoPostMetadata(slug: string, lang: SiteLang): Metadata {
  const raw = getCuadernoPostBySlug(slug);
  if (!raw) return {};
  const post = getLocalizedCuadernoPost(raw, lang);
  const isDraft =
    raw.status !== "publicado" ||
    raw.body.join(" ").replace(/\s+/g, " ").trim().length < 160;
  return buildPageMetadata({
    lang,
    title: post.title,
    description: post.subtitle,
    path: `/cuaderno/${post.slug}`,
    image: raw.relatedWork?.image,
    type: "article",
    ...(isDraft ? { robots: { index: false, follow: true } } : {}),
  });
}

export function CuadernoPostView({
  slug,
  lang,
}: {
  slug: string;
  lang: SiteLang;
}) {
  const raw = getCuadernoPostBySlug(slug);
  if (!raw) notFound();

  const post = getLocalizedCuadernoPost(raw, lang);
  const breadcrumb = generateBreadcrumbSchema(
    [
      { name: lang === "en" ? "Home" : "Inicio", path: "/" },
      { name: lang === "en" ? "Journal" : "Cuaderno", path: "/cuaderno" },
      {
        name: post.title,
        path: `/cuaderno/${post.slug}`,
      },
    ],
    lang
  );
  const articleSchema = generateArticleSchema({
    headline: post.title,
    description: post.subtitle,
    path: `/cuaderno/${post.slug}`,
    image: raw.relatedWork?.image,
    articleSection: post.categoryLabel,
    author: post.author,
    datePublished: post.date,
    wordCount: post.body.join(" ").trim().split(/\s+/).filter(Boolean).length,
    lang,
  });

  return (
    <>
      <JsonLd data={[articleSchema, breadcrumb]} />
      <CuadernoPostContent rawPost={raw} />
    </>
  );
}

export function getStoriesMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Field Journal & Stories | JARAL"
        : "Cuaderno de Campo y Relatos | JARAL",
    description:
      lang === "en"
        ? "Technical context and field stories behind wildlife, landscape, historic rally, and cultural photographs by Javier Espinosa."
        : "Notas de campo, contexto técnico y relatos detrás de cada fotografía: fauna, paisaje, tramos de rally y cultura local por Javier Espinosa.",
    path: "/stories",
    image: "/images/portfolio/fauna-naturaleza/cuervo-canario-ante-las-cumbres.jpg",
  });
}

export function StoriesView({ lang = "es" }: { lang?: SiteLang }) {
  const stories = getPhotosWithStory();
  const totalWorksCount = getAllPhotos().length;
  const collectionSchema = generateCollectionListSchema({
    name: lang === "en" ? "Field Stories & Technical Notes" : "Relatos y Notas Técnicas de Campo",
    description:
      lang === "en"
        ? "Documentary context and camera notes behind selected wildlife, landscape, and rally photographs."
        : "Contexto documental y técnica fotográfica detrás de las obras de campo del archivo.",
    path: "/stories",
    lang,
    items: stories.slice(0, 24).map((raw) => {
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
                name: lang === "en" ? "Field Stories" : "Relatos de Campo",
                path: "/stories",
              },
            ],
            lang
          ),
        ]}
      />
      <StoriesPageContent stories={stories} totalWorksCount={totalWorksCount} />
    </>
  );
}
