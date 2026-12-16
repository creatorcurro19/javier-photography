"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import TrabajosSection from "@/components/about/TrabajosSection";
import { AndalusianCenefa, AndalusianStarMark } from "@/components/ui/AndalusianMotif";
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
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-[#8C5A3C]">
            <AndalusianStarMark className="h-3 w-3 text-[#8C5A3C]/80" />
            <span>
              {t(
                "De Despeñaperros (Jaén) · Vivo en Tenerife",
                "From Despeñaperros (Andalusia) · Living in Tenerife"
              )}
            </span>
          </p>

          <h1 className="mt-3 font-serif text-3xl font-normal leading-[1.08] tracking-tight text-[#161614] sm:text-5xl">
            {t("Salir a mirar antes de ", "Looking before ")}
            <span className="italic text-[#8C5A3C]">
              {t("hacer la foto", "pressing the shutter")}
            </span>
          </h1>

          <div className="mt-7 space-y-5 text-sm leading-relaxed text-[#4E4A42] sm:text-base sm:leading-7">
            <p>
              {t("Me llamo ", "I'm ")}
              <strong className="font-semibold text-[#161614]">Javier Espinosa</strong>
              {t(
                ". Me crié en Despeñaperros, entre piedra parda, barro y encinas de Sierra Morena, y ahora vivo en el Puerto de la Cruz, en Tenerife. Aunque hoy la cámara apunta muchas veces al Atlántico y a las cumbres de la isla, sigo mirando las cosas igual que en el monte de Jaén.",
                ". I grew up in Despeñaperros, Andalusia, among holm oaks and rough Sierra Morena stone, and today I live in Puerto de la Cruz, Tenerife. Even though my camera faces the Atlantic and volcanic ridges most days now, I still look for quiet moments the same way I did back home."
              )}
            </p>
            <p>
              {t(
                "El nombre de JARAL viene de los montes de jara de mi tierra. Aquí paso bastante tiempo entre la costa norte, la niebla de Anaga y el Teide, aunque cuando viajo tiro igual de la cámara en un callejón de Marrakech o en una cuneta viendo pasar un BMW E30 de rally.",
                "The name JARAL comes from the wild rockrose hillsides of southern Spain. Most days I'm out between Tenerife's north coast, Anaga's laurel forest mist, and Mount Teide, and when I travel I shoot street markets in Marrakech or classic rally cars just the same."
              )}
            </p>
            <p>
              {t(
                "No voy cargado de focos ni preparo escenas. Tampoco meto nada con IA después. Cada copia de esta tienda sale del mismo laboratorio bajo pedido, una a una.",
                "I don't carry studio lighting or stage scenes, and I never add anything with AI later. Every print in the shop comes from this personal archive, produced one sheet at a time to order."
              )}
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-4 print:hidden">
            <Link
              href="/prints"
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#161614] px-6 py-2.5 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              <span>{t("Ver las láminas", "See the prints")}</span>
              <span>→</span>
            </Link>
            <Link
              href="/portfolio"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
            >
              <span>{t("Ver todas las fotos", "See all photos")}</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center px-2 py-2.5 text-sm font-medium text-[#5E5A51] underline underline-offset-4 decoration-[#D5CDBA] transition hover:text-[#8C5A3C] hover:decoration-[#8C5A3C]"
            >
              {t("Escríbeme", "Write to me")}
            </Link>
          </div>
        </div>

        <figure className="lg:col-span-5">
          <div className="relative w-full overflow-hidden border border-[#DFD8CA] bg-white p-2.5 shadow-sm">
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
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#6B665D]">
              <span className="font-serif text-sm text-[#161614]">Javier Espinosa Martínez</span>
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
      <section className="border-t border-[#DDD6C8] pt-12">
        <h2 className="font-serif text-2xl font-normal text-[#161614] sm:text-3xl">
          {t("Cómo trabajo e imprimo", "Field approach & print craft")}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="border-t border-[#DDD6C8] pt-5">
            <h3 className="font-serif text-lg font-normal text-[#161614]">
              {t("Cámara y calle", "Camera in the field")}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5E5A51]">
              {t(
                "Salgo con una Canon EOS R7, un Sigma 150–600mm para no agobiar a los animales, un 18–150mm, un 10–18mm para interiores y un 50mm sencillo. Cero flashes en fauna.",
                "I shoot with a Canon EOS R7, a Sigma 150–600mm telephoto to keep honest distance from animals, an 18–150mm, a 10–18mm, and a light 50mm. Zero flash on wildlife."
              )}
            </p>
          </div>

          <div className="border-t border-[#DDD6C8] pt-5">
            <h3 className="font-serif text-lg font-normal text-[#161614]">
              {t("El papel algodón", "Matte cotton paper")}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5E5A51]">
              {t(
                "Imprimo en papel algodón Fine Art mate con tintas pigmentadas para que la luz de las ventanas no dé brillos molestos ni amarillee con los años.",
                "Printed to order under calibrated profiles on matte archival cotton paper so window light doesn't reflect harshly and colors stay true."
              )}
            </p>
          </div>

          <div className="border-t border-[#DDD6C8] pt-5">
            <h3 className="font-serif text-lg font-normal text-[#161614]">
              {t("Sin cristal hasta tu casa", "Shipped in a rigid tube")}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5E5A51]">
              {t(
                "Cada foto lleva entre 12 y 30 copias en total. Van enrolladas en tubo duro con margen blanco alrededor para que enmarques en tu ciudad sin cristal roto.",
                "Each photograph is capped between 12 and 30 numbered sheets and shipped rolled in a crush-proof tube with a wide white border ready to frame locally."
              )}
            </p>
          </div>
        </div>
      </section>

      <AndalusianCenefa variant="estrella" className="text-[#8C5A3C]/55" />

      <TrabajosSection items={TRABAJOS} />
    </div>
  );
}
