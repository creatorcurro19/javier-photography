"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { AndalusianBackgroundPattern, AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import { SITE_SETTINGS } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";

export default function CraftAndArtistSection() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";

  return (
    <section
      aria-label={t("Sobre Javier Espinosa y el papel", "About Javier Espinosa and print craft")}
      className="relative overflow-hidden border-t border-[#DDD6C8] bg-[#F4F0E8] py-16 sm:py-24 text-[#161614]"
    >
      <AndalusianBackgroundPattern
        variant="laceria"
        mask="edges"
        className="text-[#161614] opacity-[0.022]"
      />
      <Container className="relative z-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
            {SITE_SETTINGS.showAuthorPortrait && SITE_SETTINGS.authorPortraitUrl && (
              <div className="relative aspect-[4/5] w-28 sm:w-36 shrink-0 overflow-hidden border border-[#DDD6C8] bg-[#EAE4D8]">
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
              <p className="inline-flex items-center gap-2 text-xs font-medium text-[#8C5A3C]">
                <AndalusianStarMark className="h-3 w-3 text-[#8C5A3C]/75" />
                <span>
                  {t(
                    "De Despeñaperros a Tenerife",
                    "From Andalusia to Tenerife"
                  )}
                </span>
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#161614]">
                {t("Quién hace esto", "Who is behind this")}
              </h2>

              <p className="mt-4 max-w-lg text-sm font-light leading-relaxed text-[#5E5A51]">
                {isEn
                  ? "I'm Javier Espinosa. I grew up in Despeñaperros, in Andalusia, and now live in Puerto de la Cruz, Tenerife. I don't carry studio lights, stage scenes, or add anything with AI afterward. When a shot comes out how I wanted, I print it to order on archival cotton paper."
                  : "Soy Javier Espinosa. Nací en Despeñaperros, en Jaén, y ahora vivo en el Puerto de la Cruz. No uso focos, no monto escenas ni meto nada con IA después. Cuando una foto sale como quería, la mando a imprimir bajo pedido."}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-6">
                <Link
                  href="/about"
                  className="text-xs font-medium text-[#161614] underline underline-offset-4 decoration-[#B5AEA1] transition hover:text-[#8C5A3C] hover:decoration-[#8C5A3C]"
                >
                  {t("Más sobre mí →", "More about me →")}
                </Link>
                <Link
                  href="/guias"
                  className="text-xs text-[#6B665D] transition hover:text-[#161614]"
                >
                  {t("Qué tamaño elegir", "Picking the right size")}
                </Link>
                <Link
                  href="/guias/papel-fine-art-edicion-limitada"
                  className="text-xs text-[#6B665D] transition hover:text-[#161614]"
                >
                  {t("Cómo es el papel", "About the paper")}
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="border-t border-[#DDD6C8] pt-4">
              <h3 className="font-serif text-xl font-normal text-[#161614]">
                {t("Sobre el papel", "Cotton paper and ink")}
              </h3>
              <p className="mt-1.5 text-xs font-light leading-relaxed text-[#5E5A51]">
                {t(
                  "Imprimo en papel algodón Fine Art mate con tintas pigmentadas para que no dé reflejos molestos delante de una ventana y aguante décadas sin amarillear.",
                  "Prints go on matte archival cotton paper with pigment inks so window light doesn't cause harsh glare and tones hold for decades."
                )}
              </p>
            </div>

            <div className="border-t border-[#DDD6C8] pt-4">
              <h3 className="font-serif text-xl font-normal text-[#161614]">
                {t("Tiradas cortas", "Small runs only")}
              </h3>
              <p className="mt-1.5 text-xs font-light leading-relaxed text-[#5E5A51]">
                {t(
                  "Cada foto lleva entre 12 y 30 copias en total. Cuando se acaban, no imprimo más de esa imagen.",
                  "Each photograph is capped between 12 and 30 numbered copies. Once they're gone, that edition closes."
                )}
              </p>
            </div>

            <div className="border-t border-[#DDD6C8] pt-4">
              <h3 className="font-serif text-xl font-normal text-[#161614]">
                {t("Por qué van sin marco", "Why they ship unframed")}
              </h3>
              <p className="mt-1.5 text-xs font-light leading-relaxed text-[#5E5A51]">
                {t(
                  "Mandar cristal desde Canarias es jugársela a que llegue roto y encarece el envío una barbaridad. Las mando enrolladas en tubo duro con margen blanco para que la enmarques en tu ciudad sin complicarte.",
                  "Shipping glass from the Canary Islands invites breakage and triples freight cost. Every print travels rolled in a tough tube with a clean white border ready for any standard or local frame."
                )}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
