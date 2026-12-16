"use client";

import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import {
  AndalusianCenefa,
  AndalusianPageBackdrop,
} from "@/components/ui/AndalusianMotif";
import { getPlazos } from "@/data/plazos";
import { SITE_CONFIG } from "@/data/site-config";
import { DEFAULT_EUR_USD_RATE, eurToUsd } from "@/lib/fx-constants";
import { useLanguage } from "@/lib/i18n";
import { FREE_INTL_SHIPPING_THRESHOLD_EUR } from "@/types/cart";

export default function CondicionesPageContent() {
  const { lang, t, href } = useLanguage();
  const plazos = getPlazos(lang);
  const intlShipUsd = eurToUsd(29, DEFAULT_EUR_USD_RATE);
  const freeThresholdUsd = eurToUsd(FREE_INTL_SHIPPING_THRESHOLD_EUR, DEFAULT_EUR_USD_RATE);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-36 pb-28 text-[#161614]">
      <AndalusianPageBackdrop variant="laceria" />
      <Container className="relative z-10">
        <div className="mx-auto max-w-4xl">
          <header className="pb-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t(
                "Contratación, Obra Gráfica y Derechos de Uso",
                "Terms of Sale, Fine Art Prints & Usage Rights"
              )}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#161614] sm:text-5xl">
              {t(
                "Condiciones de Compra, Envío y Licencias",
                "Purchasing, Shipping & Licensing Terms"
              )}
            </h1>
            <p className="mt-4 text-xs text-[#5E5A51]">
              {t(
                "Marca: JARAL · Titular: Javier Espinosa Martínez · Domicilio e identificación fiscal en el ",
                "Brand: JARAL · Studio Owner: Javier Espinosa Martínez · Full legal notice and privacy details in "
              )}
              <Link
                href={href("/legal")}
                className="font-medium text-[#161614] underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
              >
                {t("Aviso Legal", "Legal Notice & Privacy")}
              </Link>
              .
            </p>
          </header>

          <AndalusianCenefa variant="estrella" className="text-[#8C5A3C]" />

          <div className="mt-12 space-y-12 text-sm leading-relaxed text-[#4E4A42]">
            {/* 1. Producción y Envío */}
            <section id="envio" className="space-y-3">
              <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                {t(
                  "01 / Producción Fine Art y Envío en Tubo Rígido",
                  "01 / Fine Art Production & Rigid Tube Shipping"
                )}
              </h2>
              <p>
                {t(
                  "Todas las copias Fine Art se producen bajo pedido individual sobre papel algodón Fine Art mate de archivo, según la obra seleccionada.",
                  "All prints are produced individually to order on matte archival cotton paper, depending on the selected photograph."
                )}
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-[#5E5A51]">
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t("Modalidad exclusiva sin enmarcar:", "Unframed prints only:")}
                  </strong>{" "}
                  {t(
                    "Las obras se entregan únicamente como lámina con margen blanco perimetral (3 a 5 cm según formato), protegidas con papel protector dentro de un tubo rígido cilíndrico de alta densidad (3–4 mm de grosor).",
                    "Prints are delivered unframed with an archival white border (3 to 5 cm depending on format), protected in protective tissue paper inside a high-density cylindrical tube (3–4 mm wall thickness)."
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Plazos y tarifas de envío por zona:",
                      "Lead times & insured shipping rates:"
                    )}
                  </strong>{" "}
                  {plazos.copias}{" "}
                  {t("Coste de envío en tubo rígido:", "Insured rigid tube shipping:")}{" "}
                  <strong className="font-semibold text-[#161614]">
                    {t("Canarias: 0 € (incluido)", "Canary Islands: €0 (included)")}
                  </strong>{" "}
                  ·{" "}
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      `España Peninsular y Baleares: 18 € (Gratis desde ${FREE_INTL_SHIPPING_THRESHOLD_EUR} €)`,
                      `Mainland Spain & Balearics: €18 (FREE over €${FREE_INTL_SHIPPING_THRESHOLD_EUR})`
                    )}
                  </strong>{" "}
                  ·{" "}
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      `Europa y EE. UU. / Internacional: 29 € (Gratis desde ${FREE_INTL_SHIPPING_THRESHOLD_EUR} €)`,
                      `United States, Europe & Worldwide: $${intlShipUsd} USD / €29 (FREE on orders over $${freeThresholdUsd} USD / €${FREE_INTL_SHIPPING_THRESHOLD_EUR})`
                    )}
                  </strong>
                  .
                </li>
              </ul>
            </section>

            {/* 2. Pago e Impuestos */}
            <section id="pago-impuestos" className="space-y-3 border-t border-[#DDD6C8] pt-10">
              <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                {t("02 / Pago, Divisas y Aduanas", "02 / Secure Payment, Currency & US Customs")}
              </h2>
              <p>
                {t(
                  "Los precios de cada obra se muestran en Euros (€) en español y en Dólares estadounidenses (USD) en la tienda internacional (/en).",
                  "All prints in our English storefront are priced and billed natively in US Dollars (USD) via Stripe with zero hidden conversion surcharges."
                )}
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-[#5E5A51]">
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t("Precio final en carrito, impuestos y aduanas:", "Transparent checkout total & customs:")}
                  </strong>{" "}
                  {t(
                    "El precio mostrado para cada obra más el envío aplicable (gratis en Canarias y desde 220 € en todo el mundo) es el importe final cobrado en Stripe, sin recargos adicionales ocultos al pagar. Los envíos fuera de Canarias y la UE viajan asegurados y declarados como obra Fine Art (código HS 4911.91); si el país de destino aplicara aranceles o tasas locales de importación, corren a cargo del destinatario.",
                    `Printed prices plus disclosed insured shipping (free on orders $${freeThresholdUsd} USD+) equal the exact final amount billed at checkout with zero added checkout fees. Orders shipping outside the EU travel tracked and insured from the Canary Islands declared as original Fine Art (HS 4911.91); any local destination import duties or state sales taxes remain the buyer's responsibility.`
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t("Medios de pago seguros:", "Accepted payment methods:")}
                  </strong>{" "}
                  {t(
                    "Pago inmediato cifrado mediante Stripe (Visa, Mastercard, American Express, Apple Pay y Google Pay), además de opción de transferencia bancaria / factura proforma para compras directas o galerías en España y UE.",
                    "Instant 256-bit SSL encrypted checkout via Stripe supporting Visa, Mastercard, American Express, Apple Pay, Google Pay, and Stripe Link (promo codes supported). Trade invoices for interior designers and galleries are available on request."
                  )}
                </li>
              </ul>
            </section>

            {/* 3. Política de No Devolución y Daños en Tránsito */}
            <section id="desistimiento" className="space-y-3 border-t border-[#DDD6C8] pt-10">
              <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                {t(
                  "03 / Obras Bajo Pedido: Sin Devoluciones y Garantía por Daños en Tránsito",
                  "03 / Made-to-Order Final Sale & Verified Transit Damage Policy"
                )}
              </h2>
              <p>
                {t(
                  "Todas las copias de JARAL se imprimen, revisan y numeran expresamente bajo pedido tras recibir el pago; no mantenemos stock almacenado:",
                  "Every JARAL print is individually produced, color-checked, and hand-numbered to order after checkout; we do not hold pre-printed stock:"
                )}
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-[#5E5A51]">
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Obras bajo pedido — no se admiten devoluciones ni cambios por opinión:",
                      "Made-to-Order Editions — Final Sale (No Returns or Size Exchanges):"
                    )}
                  </strong>{" "}
                  {t(
                    "Al producirse expresamente conforme a tu elección de obra, formato y papel y tratarse de tiradas limitadas numeradas (supuesto legal del Art. 103.c del Real Decreto Legislativo 1/2007), una vez iniciada la impresión no se aceptan devoluciones, reembolsos ni cambios por cambio de opinión o error de medida. Por favor verifica bien las dimensiones de la pared antes de comprar.",
                    "Because each edition is custom-produced for your chosen photograph and size (Art. 103.c Spanish/EU Consumer Act & international final-sale policy), all sales are final once production begins. We do not accept returns, refunds, or exchanges for change of mind or sizing errors—please check wall measurements carefully before ordering."
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Única excepción cubierta — daño físico grave en transporte o defecto de impresión:",
                      "Strict Exception Covered — Verified Transit Damage or Print Defect:"
                    )}
                  </strong>{" "}
                  {t(
                    `Solo sustituimos una copia sin coste si el pedido sufre un daño real durante el envío (tubo aplastado o roto que marque la imagen) o presenta un defecto grave de laboratorio. Para activarlo debes escribirnos en un plazo máximo de 48 horas desde la entrega a ${SITE_CONFIG.contactEmail} con tu referencia (JE-...) adjuntando fotografías nítidas tanto del embalaje/tubo exterior completo con su etiqueta de transporte como del daño en la lámina.`,
                    `We replace a print strictly if the shipment sustains physical damage during transit (crushed or breached shipping tube affecting the image) or shows a verified print defect. You must notify ${SITE_CONFIG.contactEmail} within 48 hours of delivery quoting your order ID (JE-...) and enclosing clear photos of both the intact outer tube/shipping label and the affected print.`
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Qué no cubre la reposición:",
                      "What is not covered:"
                    )}
                  </strong>{" "}
                  {t(
                    "No se emiten reposiciones ni reembolsos sin prueba fotográfica del daño y del tubo dentro de las 48 horas posteriores a la entrega, ni por daños ocasionados al manipular o enmarcar la lámina fuera del tubo, ni por marcas leves en el margen blanco exterior pensado para quedar oculto bajo el marco o paspartú.",
                    "No replacements or refunds are issued without photographic proof of both tube and artwork within 48 hours of delivery, for creasing or damage caused during local unrolling/framing, or for minor handling marks along the outer white border intended to sit under a mat or frame."
                  )}
                </li>
              </ul>
            </section>

            {/* 4. Términos de Licencia */}
            <section id="licencias" className="space-y-3 border-t border-[#DDD6C8] pt-10">
              <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                {t(
                  "04 / Términos de Licencia de Reproducción (Rights-Managed · TIFF 16-bit)",
                  "04 / Reproduction Licensing Terms (Rights-Managed · 16-bit TIFF)"
                )}
              </h2>
              <p>
                {t(
                  "La adquisición de una copia física Fine Art no conlleva la cesión de derechos de reproducción, explotación comercial ni digitalización de la imagen. Para usos editoriales, publicitarios o corporativos:",
                  "Purchasing a physical Fine Art print does not grant reproduction, commercial exploitation, or digitization rights over the image. For editorial, advertising, or corporate uses:"
                )}
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-[#5E5A51]">
                <li>
                  {t(
                    "Toda licencia digital se otorga por escrito bajo modalidad ",
                    "All digital licenses are granted in writing on a "
                  )}
                  <strong className="font-semibold text-[#161614]">Rights-Managed (RM)</strong>
                  {t(
                    ", especificando obra, medio, alcance territorial, duración temporal y carácter exclusivo o no exclusivo.",
                    " basis, specifying the work, media channels, geographic territory, term, and exclusive or non-exclusive rights."
                  )}
                </li>
                <li>
                  {t(
                    "Los archivos máster se entregan unificados en formato ",
                    "Master files are delivered uniformly in "
                  )}
                  <strong className="font-semibold text-[#161614]">
                    {t("TIFF 16-bit sin comprimir", "uncompressed 16-bit TIFF")}
                  </strong>{" "}
                  {t(
                    "(y/o JPEG a 300 DPI en perfil Adobe RGB / sRGB según destino).",
                    "(and/or 300 DPI JPEG in Adobe RGB / sRGB according to target use)."
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Derechos de imagen de terceros y marcas/libreas de vehículos:",
                      "Third-party personality rights and vehicle trademarks/liveries:"
                    )}
                  </strong>{" "}
                  {t(
                    "En fotografías donde aparezcan personas identificables o vehículos de competición con marcas comerciales, logotipos, patrocinadores o libreas, la licencia estándar autoriza únicamente el ",
                    "For photographs featuring identifiable individuals or competition vehicles bearing commercial logos, sponsors, or race liveries, the standard license covers only "
                  )}
                  <strong className="font-semibold text-[#161614]">
                    {t("uso editorial, cultural o informativo", "editorial, cultural, or news usage")}
                  </strong>
                  {t(
                    ". Cualquier uso publicitario comercial requiere verificar previamente las autorizaciones de imagen (",
                    ". Any commercial advertising use requires prior clearance of personality rights ("
                  )}
                  <em>Model Release</em>
                  {t(") o de propiedad industrial/marcaria (", ") or trademark/property clearance (")}
                  <em>Property / Trademark Release</em>
                  {t(") con el titular correspondiente.", ") with the relevant rights holder.")}
                </li>
              </ul>
            </section>
          </div>

          <div className="mt-14 flex flex-wrap gap-4 border-t border-[#DDD6C8] pt-8">
            <Link
              href={href("/legal")}
              className="inline-flex min-h-[44px] items-center border border-[#D5CDBA] bg-[#FAF7F2] px-6 py-3 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {t("← Ver Aviso Legal y Privacidad", "← View Legal Notice & Privacy")}
            </Link>
            <Link
              href={href("/contact")}
              className="inline-flex min-h-[44px] items-center bg-[#161614] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              {t("Consultar con el Estudio →", "Contact Studio →")}
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
