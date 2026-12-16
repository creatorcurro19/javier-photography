"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { AndalusianCenefa, AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import FieldJournalExplorer from "@/components/stories/FieldJournalExplorer";
import { getLocalizedCuadernoPost, type CuadernoPost } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import type { Photo } from "@/types/photo";

type CuadernoPostWithWork = CuadernoPost & { relatedWork?: Photo };

interface CuadernoPageContentProps {
  posts: CuadernoPostWithWork[];
  stories: Photo[];
}

export default function CuadernoPageContent({
  posts,
  stories,
}: CuadernoPageContentProps) {
  const { lang, t } = useLanguage();
  const publishedCount = posts.filter((p) => p.status === "publicado").length;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pb-28 pt-32 text-[#161614]">
      <Container className="relative z-10">
        <header className="max-w-3xl">
          <div className="flex items-center gap-2 text-[#8C5A3C]">
            <AndalusianStarMark className="h-3.5 w-3.5" />
            <p className="text-xs font-medium">
              {t("Cuaderno de campo · Artículos de autor", "Field journal · Author articles")}
            </p>
          </div>
          <h1 className="mt-3 font-serif text-4xl font-normal text-[#161614] sm:text-5xl lg:text-6xl">
            {t("Cuaderno de campo", "Field Journal")}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#5E5A51] sm:text-lg font-light">
            {t(
              "Artículos técnicos y crónicas de campo sobre cómo nacen las fotografías del archivo: la espera paciente con el teleobjetivo de 600mm, la luz del alba entre el Teide y Anaga, o el pulso del rally clásico.",
              "Technical articles and field chronicles behind the archive's photographs: patient waiting at 600mm, dawn light between Mount Teide and Anaga, and the pulse of classic rallying."
            )}
          </p>
        </header>

        <AndalusianCenefa className="mt-10 text-[#DDD6C8]" />

        <section aria-label={t("Artículos del Cuaderno", "Journal Articles")} className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDD6C8] pb-4">
            <h2 className="text-xs font-medium text-[#8C5A3C]">
              {publishedCount === posts.length
                ? t(
                    `Artículos de autor · ${posts.length} entradas`,
                    `Author articles · ${posts.length} entries`
                  )
                : t(
                    `Artículos del cuaderno · ${publishedCount} publicados`,
                    `Journal articles · ${publishedCount} published`
                  )}
            </h2>
            <span className="text-xs text-[#6B665D]">
              {t("Autor: Javier Espinosa Martínez", "Author: Javier Espinosa Martínez")}
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {posts.map((rawPost) => {
              const post = getLocalizedCuadernoPost(rawPost, lang);
              const isPublished = rawPost.status === "publicado";
              const relatedWork = rawPost.relatedWork
                ? getLocalizedPhoto(rawPost.relatedWork, lang)
                : undefined;

              return (
                <article
                  key={post.slug}
                  className="flex flex-col justify-between"
                >
                  <div>
                    {relatedWork && (
                      <Link
                        href={`/cuaderno/${post.slug}`}
                        className="block w-full bg-white border border-[#DFD8CA] p-2.5 shadow-sm"
                      >
                        <div className="relative w-full overflow-hidden bg-[#EAE4D8]">
                          <Image
                            src={relatedWork.image}
                            alt={relatedWork.alt}
                            width={rawPost.relatedWork?.width ?? 1600}
                            height={rawPost.relatedWork?.height ?? 1067}
                            sizes="(max-width: 1024px) 100vw, 33vw"
                            quality={85}
                            className="block h-auto w-full transition duration-700 hover:scale-[1.02]"
                          />
                        </div>
                      </Link>
                    )}

                    <div className="pt-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B665D]">
                        <span className="font-medium text-[#8C5A3C]">
                          {isPublished
                            ? `${t("Entrada", "Entry")} ${post.number} · ${post.categoryLabel}`
                            : `${t("Borrador", "Draft")} ${post.number} · ${post.categoryLabel}`}
                        </span>
                        <span>·</span>
                        <span>{post.date}</span>
                      </div>

                      <h3 className="mt-2.5 font-serif text-2xl font-normal text-[#161614]">
                        <Link
                          href={`/cuaderno/${post.slug}`}
                          className="hover:text-[#8C5A3C] transition"
                        >
                          {post.title}
                        </Link>
                      </h3>

                      <p className="mt-2 text-xs sm:text-sm font-light leading-relaxed text-[#5E5A51]">
                        {post.subtitle}
                      </p>

                      {relatedWork && (
                        <p className="mt-3 border-t border-[#E7E0D3] pt-3 text-xs text-[#6B665D]">
                          {t("Obra relacionada:", "Related work:")}{" "}
                          <Link
                            href={`/portfolio/${relatedWork.slug}`}
                            className="font-medium text-[#161614] underline underline-offset-4 decoration-[#D5CDBA] hover:text-[#8C5A3C]"
                          >
                            {relatedWork.title} ({relatedWork.focalLength})
                          </Link>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[#DDD6C8] pt-3 flex items-center justify-between">
                    <Link
                      href={`/cuaderno/${post.slug}`}
                      className="inline-flex min-h-[40px] items-center text-xs font-medium text-[#8C5A3C] underline underline-offset-4 decoration-[#D5CDBA] hover:text-[#161614] transition"
                    >
                      {isPublished
                        ? t("Leer artículo →", "Read article →")
                        : t("Abrir borrador →", "Open draft →")}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section
          aria-label={t("Notas de campo por obra", "Field notes per work")}
          className="mt-20 border-t border-[#DDD6C8] pt-14"
        >
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#161614]">
            {t(
              `Notas de campo del archivo (${stories.length} obras comentadas)`,
              `Archive field notes (${stories.length} annotated works)`
            )}
          </h2>
          <FieldJournalExplorer stories={stories} />
        </section>
      </Container>
    </div>
  );
}
