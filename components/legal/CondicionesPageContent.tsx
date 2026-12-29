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
                {t("02 / Pago, Divisas, IGIC y Aduanas", "02 / Secure Payment, Currency, IGIC & Customs")}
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
                    {t("IGIC, impuestos y aduanas (a cargo del comprador):", "Canary Islands IGIC, taxes & customs (paid by buyer):")}
                  </strong>{" "}
                  {t(
                    `El importe cobrado en Stripe (obra + envío aplicable, gratis en Canarias y desde ${FREE_INTL_SHIPPING_THRESHOLD_EUR} € en todo el mundo) no tiene recargos ocultos de la pasarela. El IGIC aplicable en entregas en Canarias corre a cargo del cliente. En los envíos que salen de Canarias hacia Península, Baleares, resto de la Unión Europea o terceros países, el pedido viaja asegurado y declarado como obra Fine Art (código HS 4911.91); cualquier IVA, arancel, tasa local de importación o gestión de despacho aduanero (DUA) en destino corre a cargo del destinatario.`,
                    `The amount charged in Stripe (artwork + disclosed shipping, free on orders $${freeThresholdUsd} USD+) includes no hidden checkout fees. Any applicable Canary Islands IGIC is paid by the buyer. Orders shipping outside the Canary Islands (to Mainland Spain, Balearics, the EU, or worldwide) travel tracked and insured declared as original Fine Art (HS 4911.91); any destination VAT, import duties, local taxes, or customs clearance fees (DUA) remain the buyer's responsibility.`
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

            {/* 3. Derecho de Desistimiento (14 días) y Garantía Legal (3 años) */}
            <section id="desistimiento" className="space-y-4 border-t border-[#DDD6C8] pt-10">
              <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                {t(
                  "03 / Derecho de Desistimiento (14 días) y Garantía Legal de 3 Años",
                  "03 / 14-Day Right of Withdrawal & 3-Year Legal Warranty"
                )}
              </h2>
              <p>
                {t(
                  "En JARAL puedes ejercer tu derecho legal de desistimiento sobre las láminas adquiridas online, sin necesidad de justificar tu decisión:",
                  "At JARAL you can exercise your statutory right of withdrawal on prints purchased online without giving any reason:"
                )}
              </p>
              <ul className="list-disc space-y-2 pl-5 text-[#5E5A51]">
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Plazo de 14 días naturales desde la entrega:",
                      "14 calendar days from delivery:"
                    )}
                  </strong>{" "}
                  {t(
                    "Dispones de 14 días naturales desde el día en que tú o un tercero indicado por ti reciba la lámina para comunicarnos tu decisión de desistir del contrato.",
                    "You have 14 calendar days from the day you (or a third party indicated by you) receive the print to notify us of your decision to withdraw."
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Gastos de devolución a cargo del comprador:",
                      "Return shipping paid by the buyer:"
                    )}
                  </strong>{" "}
                  {t(
                    "El coste directo de devolución de la lámina (en un embalaje rígido equivalente que la proteja durante el transporte) corre a cargo del comprador. Esta condición se informa siempre antes de finalizar la compra.",
                    "The direct cost of returning the print (in an equivalent rigid protective tube) is paid by the buyer. This is always disclosed before purchase."
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Reembolso en 14 días como máximo (incluye envío estándar de ida):",
                      "Refund within 14 days max (including standard outbound shipping):"
                    )}
                  </strong>{" "}
                  {t(
                    "Te reembolsaremos todos los pagos recibidos por la obra, incluidos los gastos de envío estándar de ida (no se incluyen suplementos si elegiste una entrega más cara que la estándar), utilizando el mismo medio de pago en un plazo máximo de 14 días naturales desde que recibamos la lámina devuelta o la prueba fehaciente de su envío, lo que ocurra primero.",
                    "We will refund all payments received for the print, including standard outbound shipping costs, using the same payment method within 14 calendar days maximum from receiving the returned print or proof of return shipment, whichever occurs first."
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Garantía legal de 3 años:",
                      "3-year legal warranty:"
                    )}
                  </strong>{" "}
                  {t(
                    "Todas las láminas cuentan con la garantía legal de conformidad de 3 años desde la entrega frente a defectos de fabricación o impresión conforme a la normativa aplicable.",
                    "All prints are covered by the statutory 3-year legal conformity warranty from delivery against manufacturing or printing defects."
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Daños en transporte (48 h como recomendación):",
                      "Transit damage (48h recommendation only):"
                    )}
                  </strong>{" "}
                  {t(
                    `Si al abrir el envío observas un golpe en el tubo o daño en la lámina, te recomendamos avisarnos en las primeras 48 horas en ${SITE_CONFIG.contactEmail} adjuntando fotos del embalaje y de la lámina para agilizar la reposición o reclamación al transportista. Este plazo es únicamente una recomendación práctica y nunca un límite a tus derechos legales.`,
                    `If you notice damage to the tube or print upon delivery, we recommend notifying ${SITE_CONFIG.contactEmail} within 48 hours with photos of the tube and print to speed up the carrier claim and replacement. This is strictly a practical recommendation and never limits your statutory rights.`
                  )}
                </li>
              </ul>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href={href("/desistimiento")}
                  className="inline-flex min-h-[44px] items-center bg-[#161614] px-6 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
                >
                  {t("Desistir del contrato aquí", "Withdraw from contract here")}
                </Link>
                <Link
                  href={`${href("/desistimiento")}#formulario-modelo`}
                  className="inline-flex min-h-[44px] items-center border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-3 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
                >
                  {t("Ver formulario modelo", "View model withdrawal form")}
                </Link>
              </div>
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
