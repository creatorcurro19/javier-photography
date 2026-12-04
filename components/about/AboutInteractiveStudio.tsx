"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import TrabajosSection from "@/components/about/TrabajosSection";
import { TRABAJOS } from "@/data/trabajos";
import { SITE_SETTINGS } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";

const PORTRAIT_IMAGE =
  SITE_SETTINGS.showAuthorPortrait && SITE_SETTINGS.authorPortraitUrl
    ? SITE_SETTINGS.authorPortraitUrl
    : "/images/portfolio/hero/hero.jpg";

export default function AboutInteractiveStudio() {
  const { t } = useLanguage();

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Cabecera y retrato directo sin efectos ni cajas */}
      <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs text-[#A39E93]">
            {t(
              "Despeñaperros, Sierra Morena (Jaén) · Hoy en Tenerife",
              "Born in Despeñaperros, Andalusia · Living in Tenerife"
            )}
          </p>

          <h1 className="mt-3 font-serif text-3xl font-light leading-[1.08] tracking-tight text-[#EBE7DF] sm:text-5xl">
            {t("Observar antes de ", "Observe before ")}
            <span className="italic text-[#C5A880]">
              {t("disparar", "pressing the shutter")}
            </span>
          </h1>

          <blockquote className="mt-7 border-l border-[#C5A880]/60 pl-5 font-serif text-lg italic leading-relaxed text-[#EBE7DF]/90 sm:text-xl">
            {t(
              "«La fotografía no tiene que demostrar constantemente lo impresionante que es el mundo. A veces basta con detenerse a observarlo.»",
              '"Photography does not constantly need to prove how dramatic the world is. Sometimes it is enough simply to pause and look."'
            )}
          </blockquote>

          <div className="mt-7 space-y-5 text-sm font-light leading-relaxed text-[#EBE7DF]/85 sm:text-base sm:leading-7">
            <p>
              {t("Soy ", "I am ")}
              <strong className="font-normal text-[#F7F4EE]">Javier Espinosa</strong>
              {t(
                ", nacido en Despeñaperros —en el corazón de Sierra Morena, Jaén— y actualmente vivo en Tenerife. Aunque hoy mi cámara mira muchas veces hacia el Atlántico y los montes volcánicos de la isla, sigo siendo de tierra de encinas, barro, piedra parda y sierra brava.",
                ", born and raised in Despeñaperros —the mountain pass of Sierra Morena in Jaén, Andalusia— and currently living in Tenerife. Even though my camera often turns toward the Atlantic and volcanic ridges today, my way of seeing comes straight from Andalusian stone, holm oaks, and mountain silence."
              )}
            </p>
            <p>
              {t(
                "El nombre JARAL viene precisamente de los montes de jara que cubren mi tierra: paisaje seco, olor a monte alto tras la lluvia y quietud. Me interesa perderme en lugares distintos, fijarme en lo que casi nadie mira y fotografiar fauna, paisajes, coches clásicos, arquitectura y oficios sin artificios ni encasillarme en una sola etiqueta.",
                "JARAL is named after the wild rockrose scrubland of the Sierra Morena slopes where I grew up. I care about getting lost in unfamiliar places, noticing what passes unseen, and photographing wildlife, landscapes, historic rally cars, architecture, and crafts without artificial lighting or rigid boxes."
              )}
            </p>
            <p>
              {t(
                "Trabajo siempre con luz natural, esperando a que la escena suceda por sí sola sin añadir ni inventar nada. Cada lámina de la tienda nace de ese archivo personal y se imprime una a una bajo pedido.",
                "I work exclusively with natural light, waiting patiently rather than staging scenes or using generative tricks. Every print in the shop comes directly from this personal archive, produced one sheet at a time to order."
              )}
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-4 print:hidden">
            <Link
              href="/prints"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#C5A880] bg-[#C5A880] px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-[#0B0C0E] font-medium transition hover:bg-[#EBE7DF] hover:border-[#EBE7DF]"
            >
              <span>{t("Ver láminas disponibles", "Shop limited prints")}</span>
              <span>→</span>
            </Link>
            <Link
              href="/portfolio"
              className="inline-flex min-h-[44px] items-center gap-2 border border-white/20 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[#EBE7DF] transition hover:border-white hover:text-white"
            >
              <span>{t("Explorar archivo", "Browse archive")}</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center px-2 py-2.5 text-xs uppercase tracking-[0.18em] text-[#A39E93] underline underline-offset-4 decoration-white/25 transition hover:text-white hover:decoration-[#C5A880]"
            >
              {t("Escribirme", "Get in touch")}
            </Link>
          </div>
        </div>

        <figure className="lg:col-span-5">
          <div className="relative w-full overflow-hidden bg-[#151618]">
            <Image
              src={PORTRAIT_IMAGE}
              alt={t(
                "Retrato de Javier Espinosa, fotógrafo nacido en Despeñaperros (Jaén) y residente en Tenerife",
                "Portrait of Javier Espinosa, photographer born in Despeñaperros (Jaén, Andalusia) living in Tenerife"
              )}
              width={682}
              height={1024}
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="block h-auto w-full object-cover"
            />
          </div>
          {SITE_SETTINGS.showAuthorPortrait && (
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#A39E93]">
              <span className="font-serif text-sm text-[#EBE7DF]">Javier Espinosa Martínez</span>
              <span>
                {t(
                  "Natural de Despeñaperros (Jaén) · Vive en Tenerife",
                  "From Despeñaperros (Jaén) · Living in Tenerife"
                )}
              </span>
            </figcaption>
          )}
        </figure>
      </section>

      {/* Criterio y proceso en columnas abiertas, sin recuadros cerrados */}
      <section className="border-t border-white/[0.1] pt-12">
        <h2 className="font-serif text-2xl font-light text-[#EBE7DF] sm:text-3xl">
          {t("Cómo trabajo e imprimo", "Field approach & print craft")}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="border-t border-white/[0.12] pt-5">
            <h3 className="font-serif text-lg text-[#F7F4EE]">
              {t("Luz natural y respeto", "Natural light, nothing staged")}
            </h3>
            <p className="mt-2.5 text-sm font-light leading-relaxed text-[#A39E93]">
              {t(
                "Disparo con Canon EOS R7, teleobjetivo Sigma 150–600mm para mantener distancia real con la fauna y focales medias para paisaje, rally y calle. Sin flashes invasivos ni alteraciones digitales.",
                "I shoot with a Canon EOS R7, a Sigma 150–600mm telephoto to keep honest distance from wildlife, and mid-range lenses for landscapes, classic rallying, and street work."
              )}
            </p>
          </div>

          <div className="border-t border-white/[0.12] pt-5">
            <h3 className="font-serif text-lg text-[#F7F4EE]">
              {t("Papel de algodón 308g", "Hahnemühle Photo Rag 308g")}
            </h3>
            <p className="mt-2.5 text-sm font-light leading-relaxed text-[#A39E93]">
              {t(
                "Las copias se imprimen bajo perfil calibrado sobre algodón 100 % libre de ácidos (ISO 9706) y papel baritado, con tintas pigmentadas de museo preparadas para durar más de un siglo.",
                "Prints are proofed under calibrated ICC profiles on 100% acid-free cotton rag (ISO 9706) and archival baryta using 12-pigment mineral inks rated past 100 years."
              )}
            </p>
          </div>

          <div className="border-t border-white/[0.12] pt-5">
            <h3 className="font-serif text-lg text-[#F7F4EE]">
              {t("Tiradas firmadas y envío", "Signed editions & delivery")}
            </h3>
            <p className="mt-2.5 text-sm font-light leading-relaxed text-[#A39E93]">
              {t(
                "Cada edición limitada (entre 12 y 30 ejemplares) se revisa en persona, se firma y numera a lápiz, y viaja sin cristal en tubo rígido asegurado con margen listo para enmarcar.",
                "Editions are strictly limited to 12–30 prints, personally inspected, pencil-signed, and shipped worldwide in crush-proof tubes ready for custom framing."
              )}
            </p>
          </div>
        </div>
      </section>

      <TrabajosSection items={TRABAJOS} />
    </div>
  );
}
