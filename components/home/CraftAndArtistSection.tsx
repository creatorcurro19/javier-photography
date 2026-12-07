"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { SITE_SETTINGS } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";

export default function CraftAndArtistSection() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";

  return (
    <section
      aria-label={t("Sobre Javier Espinosa y el papel", "About Javier Espinosa and print craft")}
      className="border-t border-white/[0.08] bg-[#0B0C0E] py-16 sm:py-24"
    >
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
            {SITE_SETTINGS.showAuthorPortrait && SITE_SETTINGS.authorPortraitUrl && (
              <div className="relative aspect-[4/5] w-28 sm:w-36 shrink-0 overflow-hidden bg-[#121316]">
                <Image
                  src={SITE_SETTINGS.authorPortraitUrl}
                  alt={t(
                    "Javier Espinosa, nacido en Despeñaperros (Jaén) y residente en Tenerife",
                    "Javier Espinosa, born in Sierra Morena (Andalusia) living in Tenerife"
                  )}
                  fill
                  sizes="(max-width: 640px) 112px, 144px"
                  className="object-cover object-[center_35%]"
                />
              </div>
            )}

            <div>
              <p className="font-mono text-xs text-[#A39E93]">
                {t(
                  "Nacido en Despeñaperros (Jaén) · Residente en Tenerife",
                  "Born in Despeñaperros, Andalusia · Living in Tenerife"
                )}
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-light text-[#F7F4EE]">
                {t("Sobre mí y cada copia", "Behind every photograph")}
              </h2>

              <p className="mt-4 max-w-lg text-sm font-light leading-relaxed text-[#EBE7DF]/80">
                {isEn
                  ? "I was born in Despeñaperros in Sierra Morena, Andalusia, and today I live in Tenerife. Every photograph in JARAL is shot strictly in natural light—no staging, no generative shortcuts—and printed individually to order on archival Fine Art paper."
                  : "Soy Javier Espinosa, nacido en Despeñaperros (Sierra Morena, Jaén) y afincado hoy en Tenerife. Todas las imágenes de JARAL están hechas con luz natural, sin montajes ni añadidos artificiales, y se imprimen una a una bajo pedido en papel Fine Art profesional de archivo."}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-6">
                <Link
                  href="/about"
                  className="text-xs text-[#EBE7DF] underline underline-offset-4 decoration-white/30 transition hover:text-[#C5A880] hover:decoration-[#C5A880]"
                >
                  {t("Leer sobre mí →", "Read my story →")}
                </Link>
                <Link
                  href="/guias"
                  className="text-xs text-[#8E8A80] transition hover:text-[#EBE7DF]"
                >
                  {t("Guía de tamaños y enmarcado", "Sizing & framing guides")}
                </Link>
                <Link
                  href="/guias/papel-fine-art-edicion-limitada"
                  className="text-xs text-[#8E8A80] transition hover:text-[#EBE7DF]"
                >
                  {t("Qué es el papel Fine Art", "Archival Fine Art standard")}
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="border-t border-white/[0.1] pt-4">
              <h3 className="font-serif text-lg font-light text-[#F7F4EE]">
                {t("Papel Fine Art profesional", "Professional Archival Paper")}
              </h3>
              <p className="mt-1.5 text-xs font-light leading-relaxed text-[#A39E93]">
                {t(
                  "Soporte fotográfico de archivo y tintas pigmentadas pensadas para conservar color y contraste a largo plazo.",
                  "Professional Fine Art print stock produced with pigment inks built for long-term color fidelity."
                )}
              </p>
            </div>

            <div className="border-t border-white/[0.1] pt-4">
              <h3 className="font-serif text-lg font-light text-[#F7F4EE]">
                {t("Ediciones limitadas cortas", "Short Limited Editions")}
              </h3>
              <p className="mt-1.5 text-xs font-light leading-relaxed text-[#A39E93]">
                {t(
                  "Tiradas cerradas de 12 a 30 copias numeradas por obra, impresas individualmente bajo pedido.",
                  "Strictly closed runs of 12–30 numbered prints per artwork, produced individually to order."
                )}
              </p>
            </div>

            <div className="border-t border-white/[0.1] pt-4">
              <h3 className="font-serif text-lg font-light text-[#F7F4EE]">
                {t("Envío en tubo rígido sin cristal", "Crush-proof tube delivery")}
              </h3>
              <p className="mt-1.5 text-xs font-light leading-relaxed text-[#A39E93]">
                {t(
                  "Con margen blanco perimetral listo para enmarcar en tu ciudad y reposición inmediata sin coste ante cualquier daño.",
                  "Includes a wide white framing margin ready for any custom framer, plus free replacement in transit."
                )}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
