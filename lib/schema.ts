import { BASE_PRINT_FORMATS, type PrintFormatId } from "@/data/formatos";
import { SITE_CONFIG, SITE_SETTINGS } from "@/data/site-config";
import { DEFAULT_EUR_USD_RATE, eurToUsd } from "@/lib/fx-constants";
import { localizeHref, translatePaper, type SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto, getLocalizedProject } from "@/lib/i18n-works";
import { absoluteUrl } from "@/lib/metadata";
import { getEditionAvailability } from "@/lib/photos";
import { FREE_INTL_SHIPPING_THRESHOLD_EUR, getFormatsForPhoto } from "@/types/cart";
import {
  CATEGORY_METADATA,
  type Photo,
  type PhotoCategory,
  type Project,
} from "@/types/photo";

function getOfficialSameAsUrls(): string[] {
  return [
    SITE_CONFIG.social.instagram,
    SITE_CONFIG.social.instagramFauna,
    SITE_CONFIG.social.pinterest,
    SITE_CONFIG.social.saatchi,
    SITE_CONFIG.social.getty,
  ].filter((url) => Boolean(url && url.trim().length > 0));
}

export function generateWebSiteSchema(lang: SiteLang = "es") {
  const isEn = lang === "en";
  const searchTarget = `${absoluteUrl(localizeHref("/portfolio", lang))}?q={search_term_string}`;
  return {
    "@context": "https://schema.org",
    "@type": ["WebSite", "ArtGallery"],
    "@id": absoluteUrl("/#website"),
    name: "JARAL",
    alternateName: isEn
      ? "JARAL — Fine Art Editions by Javier Espinosa"
      : "JARAL — Ediciones Fine Art de Javier Espinosa",
    url: absoluteUrl(localizeHref("/", lang)),
    inLanguage: isEn ? "en-US" : "es-ES",
    description: isEn
      ? "JARAL is the independent print shop of Javier Espinosa: numbered limited-edition Morocco, wildlife, volcanic landscape, and natural-light architecture photographs on matte cotton paper."
      : "JARAL es la tienda de láminas de Javier Espinosa: fotografía de Marruecos, fauna, paisajes volcánicos y arquitectura con luz natural en tiradas cortas sobre papel algodón mate.",
    publisher: {
      "@id": absoluteUrl("/#organization"),
    },
    creator: {
      "@id": absoluteUrl("/#author"),
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: searchTarget,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildMerchantReturnPolicy(lang: SiteLang) {
  const isEn = lang === "en";
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: isEn ? ["US", "CA", "GB", "ES"] : ["ES", "US", "GB", "CA"],
    returnPolicyCountry: "ES",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 14,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    refundType: "https://schema.org/FullRefund",
    merchantReturnLink: absoluteUrl(localizeHref("/desistimiento", lang)),
  };
}

export function generateOnlineStoreSchema(lang: SiteLang = "es") {
  const isEn = lang === "en";
  return {
    "@context": "https://schema.org",
    "@type": ["OnlineStore", "ArtGallery"],
    "@id": absoluteUrl("/#organization"),
    name: "JARAL",
    alternateName: isEn
      ? "JARAL Fine Art Editions"
      : "JARAL — Ediciones Fine Art",
    url: absoluteUrl(localizeHref("/", lang)),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/icon-512.png"),
      width: 512,
      height: 512,
    },
    image: absoluteUrl("/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg"),
    email: `mailto:${SITE_CONFIG.contactEmail}`,
    priceRange: "€€–€€€",
    founder: {
      "@id": absoluteUrl("/#author"),
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: SITE_CONFIG.contactEmail,
      availableLanguage: ["Spanish", "English"],
      url: absoluteUrl(localizeHref("/contact", lang)),
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Puerto de la Cruz, Tenerife",
      postalCode: "38400",
      addressRegion: isEn ? "Canary Islands" : "Canarias",
      addressCountry: "ES",
    },
    areaServed: isEn
      ? ["US", "CA", "GB", "ES", "DE", "FR", "IT", "NL", "AU", "JP"]
      : ["ES", "DE", "FR", "GB", "IT", "PT", "US"],
    hasMerchantReturnPolicy: buildMerchantReturnPolicy(lang),
    sameAs: getOfficialSameAsUrls(),
  };
}

export function generatePersonSchema(lang: SiteLang = "es") {
  const isEn = lang === "en";
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": absoluteUrl("/#author"),
    name: "Javier Espinosa Martínez",
    hasOccupation: {
      "@type": "Occupation",
      name: isEn
        ? "Fine Art, Wildlife & Documentary Photographer"
        : "Fotógrafo Fine Art, de Naturaleza y Documental",
      occupationalCategory: "Photographer",
    },
    alternateName: [
      "JARAL",
      "JARAL Fine Art Editions",
      "Javier Espinosa Fotografía",
      "Javier Espinosa Photography",
    ],
    url: absoluteUrl(localizeHref("/", lang)),
    image: absoluteUrl(
      SITE_SETTINGS.showAuthorPortrait && SITE_SETTINGS.authorPortraitUrl
        ? SITE_SETTINGS.authorPortraitUrl
        : "/images/portfolio/hero/hero.jpg"
    ),
    email: `mailto:${SITE_CONFIG.contactEmail}`,
    jobTitle: isEn
      ? "Independent Fine Art & Documentary Photographer — Wildlife, Landscape, Motorsport & Architecture"
      : "Fotógrafo Independiente & Fine Art Photographer — Naturaleza, Paisajes, Arquitectura y Cultura",
    description: isEn
      ? "Independent natural-light photographer born in Despeñaperros (Sierra Morena, Andalusia) and based in Tenerife. Matte archival cotton prints in numbered editions (12–30) and direct photography commissions."
      : "Soy Javier Espinosa, nacido en Despeñaperros (Sierra Morena, Jaén) y afincado en Tenerife. Trabajo solo con luz natural entre Marruecos, fauna a 600mm, paisajes y arquitectura, con láminas en papel algodón mate.",
    birthPlace: {
      "@type": "Place",
      name: isEn
        ? "Despeñaperros, Sierra Morena, Jaén, Andalusia, Spain"
        : "Despeñaperros, Sierra Morena, Jaén, España",
    },
    knowsLanguage: isEn ? ["en", "es"] : ["es", "en"],
    nationality: {
      "@type": "Country",
      name: "Spain",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tenerife",
      addressRegion: isEn ? "Canary Islands" : "Canarias",
      addressCountry: "ES",
    },
    knowsAbout: [
      "Landscapes: Natural-Light Landscape Photography",
      "Wildlife: Wildlife & Bird Photography at 600mm",
      "Motorsport: Classic & Historic Rally Photography",
      "Urban & Architecture: Natural-Light Space & Architecture Photography",
      "Documentary: Rural Crafts & Documentary Photography",
      "Matte Archival Cotton Paper Printing",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: isEn
        ? "Limited Edition Prints, Commissions & Licensing"
        : "Láminas, Encargos y Licencias de Imagen",
      itemListElement: [
        {
          "@type": "OfferCatalog",
          name: isEn
            ? "Limited Edition Matte Cotton Prints (Worldwide Shipping)"
            : "Láminas en Papel Algodón Mate de Archivo",
          url: absoluteUrl(localizeHref("/prints", lang)),
        },
        {
          "@type": "OfferCatalog",
          name: isEn
            ? "Photography Commissions & Historic Rally Coverage"
            : "Servicios de Fotografía y Cobertura de Rally",
          url: absoluteUrl(localizeHref("/servicios", lang)),
        },
        {
          "@type": "OfferCatalog",
          name: isEn
            ? "High-Resolution 16-bit TIFF Image Licensing"
            : "Licencias de Imagen en Alta Resolución",
          url: absoluteUrl(localizeHref("/licensing", lang)),
        },
      ],
    },
    brand: {
      "@type": "Brand",
      name: "JARAL",
      url: absoluteUrl("/"),
      logo: absoluteUrl("/icon-512.png"),
    },
    sameAs: getOfficialSameAsUrls(),
  };
}

export function generatePhotoSchema(rawPhoto: Photo, lang: SiteLang = "es") {
  const isEn = lang === "en";
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const pageUrl = absoluteUrl(localizeHref(`/portfolio/${photo.slug}`, lang));
  const imgUrl = absoluteUrl(photo.image);
  const catMeta = CATEGORY_METADATA[photo.category];
  const licenseUrl = absoluteUrl(localizeHref("/licensing", lang));

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": photo.prints
      ? ["ImageObject", "Photograph", "VisualArtwork", "Product"]
      : ["ImageObject", "Photograph"],
    "@id": pageUrl,
    name: photo.title,
    headline: `${photo.title}${photo.location ? ` — ${photo.location}` : ""}`,
    caption: photo.description,
    description: photo.description,
    alternateName: photo.alt,
    image: imgUrl,
    thumbnailUrl: imgUrl,
    contentUrl: imgUrl,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    representativeOfPage: true,
    encodingFormat: "image/jpeg",
    inLanguage: isEn ? "en-US" : "es-ES",
    genre: catMeta
      ? isEn
        ? catMeta.titleEn
        : `${catMeta.title} / ${catMeta.titleEn}`
      : photo.category,
    width: {
      "@type": "QuantitativeValue",
      value: photo.width,
      unitCode: "E37",
    },
    height: {
      "@type": "QuantitativeValue",
      value: photo.height,
      unitCode: "E37",
    },
    // Google Images Licensable Badge Required Fields
    license: licenseUrl,
    acquireLicensePage: licenseUrl,
    creditText: "Javier Espinosa Martínez",
    copyrightNotice: isEn
      ? `© ${photo.year} Javier Espinosa Martínez. All rights reserved.`
      : `© ${photo.year} Javier Espinosa Martínez. Todos los derechos reservados.`,
    copyrightYear: photo.year,
    creator: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: "Javier Espinosa Martínez",
      url: absoluteUrl(localizeHref("/about", lang)),
    },
    author: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: "Javier Espinosa Martínez",
    },
    copyrightHolder: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: "Javier Espinosa Martínez",
    },
    dateCreated: `${photo.year}`,
    datePublished: `${photo.year}-01-01`,
    dateModified: photo.year >= 2026 ? "2026-12-16" : `${photo.year}-12-31`,
    isPartOf: photo.seriesSlug
      ? [
          { "@id": absoluteUrl("/#website") },
          {
            "@type": "ImageGallery",
            name: photo.series ?? photo.seriesSlug,
            url: absoluteUrl(localizeHref(`/projects/${photo.seriesSlug}`, lang)),
          },
        ]
      : { "@id": absoluteUrl("/#website") },
    isFamilyFriendly: true,
    keywords: photo.keywords.join(", "),
    exifData: [
      { "@type": "PropertyValue", name: "Camera", value: photo.camera },
      { "@type": "PropertyValue", name: "Lens", value: photo.lens },
      { "@type": "PropertyValue", name: "FocalLength", value: photo.focalLength },
      { "@type": "PropertyValue", name: "FNumber", value: photo.aperture },
      { "@type": "PropertyValue", name: "ExposureTime", value: photo.shutter },
      { "@type": "PropertyValue", name: "ISOSpeedRatings", value: String(photo.iso) },
    ],
  };

  if (photo.location) {
    schema.contentLocation = {
      "@type": "Place",
      name: photo.location,
      ...(photo.country
        ? {
            address: {
              "@type": "PostalAddress",
              addressLocality: photo.location,
              addressCountry: photo.country,
            },
          }
        : {}),
      ...(photo.coordinates
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: photo.coordinates.lat,
              longitude: photo.coordinates.lng,
            },
          }
        : {}),
    };
  }

  schema.artform = photo.prints
    ? isEn
      ? "Limited Edition Fine Art Photography"
      : "Fotografía Fine Art de Autor / Fine Art Photography"
    : isEn
      ? "Documentary & Archival Photography"
      : "Fotografía Documental y de Archivo";

  if (photo.prints) {
    const pricing = photo.pricing;
    const formats = getFormatsForPhoto(photo, lang);
    const editionTotal = pricing?.editionTotal ?? 25;

    schema.artMedium = pricing?.paper
      ? translatePaper(pricing.paper, lang)
      : isEn
        ? "Archival Giclée print on matte archival cotton paper"
        : "Impresión Giclée sobre papel algodón Fine Art mate de archivo";
    schema.surface = isEn
      ? "Matte Archival Cotton Paper (shipped unframed in rigid protective tube)"
      : "Papel algodón Fine Art mate de archivo (envío en tubo rígido sin marco)";
    schema.artEdition = isEn
      ? `Numbered limited edition of ${editionTotal} prints`
      : `Edición limitada numerada de ${editionTotal} ejemplares`;

    const makeDeliveryTime = (minTransit: number, maxTransit: number) => ({
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: 7,
        maxValue: 10,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: minTransit,
        maxValue: maxTransit,
        unitCode: "DAY",
      },
    });

    schema.sku = `JE-${photo.id.toUpperCase()}`;
    schema.mpn = photo.id;
    schema.material = pricing?.paper
      ? translatePaper(pricing.paper, lang)
      : isEn
        ? "Matte Archival Cotton Paper"
        : "Papel algodón Fine Art mate de archivo";
    schema.brand = {
      "@type": "Brand",
      name: "JARAL",
    };
    schema.category = catMeta
      ? isEn
        ? catMeta.titleEn
        : catMeta.title
      : photo.category;

    const offerCurrency = isEn ? "USD" : "EUR";
    const toCurrencyAmount = (eur: number) =>
      isEn ? `${eurToUsd(eur, DEFAULT_EUR_USD_RATE)}.00` : `${eur}.00`;

    const buildShippingForPrice = (eurPrice: number) => {
      const freeOverThreshold = eurPrice >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
      return [
        {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: freeOverThreshold ? "0.00" : toCurrencyAmount(29),
            currency: offerCurrency,
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: ["US", "CA", "AU", "JP", "MX"],
          },
          deliveryTime: makeDeliveryTime(12, 25),
        },
        {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: freeOverThreshold ? "0.00" : toCurrencyAmount(29),
            currency: offerCurrency,
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: ["GB", "DE", "FR", "IT", "NL", "PT", "BE", "AT", "SE", "IE"],
          },
          deliveryTime: makeDeliveryTime(10, 20),
        },
        {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: "0.00",
            currency: offerCurrency,
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressRegion: "Canarias",
            addressCountry: "ES",
          },
          deliveryTime: makeDeliveryTime(3, 7),
        },
        {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: freeOverThreshold ? "0.00" : toCurrencyAmount(18),
            currency: offerCurrency,
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "ES",
          },
          deliveryTime: makeDeliveryTime(7, 15),
        },
      ];
    };

    const merchantReturnPolicy = buildMerchantReturnPolicy(lang);

    const offerUrl = absoluteUrl(`${localizeHref(`/portfolio/${photo.slug}`, lang)}#adquirir-copia`);
    const availableFormats = ([formats.estudio, formats.galeria, formats.coleccion]).filter(
      (fmt) => !fmt.disabled
    );
    const eurPrices = availableFormats.map((fmt) => fmt.price);
    const minEur = Math.min(...eurPrices);
    const maxEur = Math.max(...eurPrices);
    const lowPrice = String(isEn ? eurToUsd(minEur, DEFAULT_EUR_USD_RATE) : minEur);
    const highPrice = String(isEn ? eurToUsd(maxEur, DEFAULT_EUR_USD_RATE) : maxEur);
    const tubeTag = isEn ? "Rigid tube" : "Tubo rígido";
    const defaultShippingDetails = buildShippingForPrice(minEur);

    // Disponibilidad REAL de la edición limitada (ejemplares vendidos desde /admin)
    const edition = getEditionAvailability(photo);
    const availabilityUrl = edition.isSoldOut
      ? "https://schema.org/SoldOut"
      : edition.isLowStock
        ? "https://schema.org/LimitedAvailability"
        : "https://schema.org/InStock";

    schema.offers = {
      "@type": "AggregateOffer",
      priceCurrency: offerCurrency,
      lowPrice,
      highPrice,
      offerCount: String(availableFormats.length),
      availability: availabilityUrl,
      itemCondition: "https://schema.org/NewCondition",
      url: offerUrl,
      seller: { "@id": absoluteUrl("/#organization") },
      shippingDetails: defaultShippingDetails,
      hasMerchantReturnPolicy: merchantReturnPolicy,
      offers: availableFormats.map((fmt) => ({
        "@type": "Offer",
        sku: `JE-${photo.id.toUpperCase()}-${fmt.id.toUpperCase()}`,
        name: `${photo.title} — ${fmt.name} (${fmt.dimensions} · Ed. ${editionTotal} · ${tubeTag})`,
        price: String(isEn ? eurToUsd(fmt.price, DEFAULT_EUR_USD_RATE) : fmt.price),
        priceCurrency: offerCurrency,
        priceValidUntil: "2027-12-31",
        availability: availabilityUrl,
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@id": absoluteUrl("/#organization") },
        inventoryLevel: {
          "@type": "QuantitativeValue",
          value: edition.remaining,
          unitText: isEn ? "numbered prints remaining in edition" : "ejemplares restantes de la edición",
        },
        url: offerUrl,
        shippingDetails: buildShippingForPrice(fmt.price),
        hasMerchantReturnPolicy: merchantReturnPolicy,
        warranty: {
          "@type": "WarrantyPromise",
          durationOfWarranty: {
            "@type": "QuantitativeValue",
            value: 3,
            unitCode: "ANN",
          },
          warrantyScope: isEn
            ? "3-year statutory legal conformity warranty"
            : "Garantía legal de conformidad de 3 años",
        },
      })),
    };
  }

  return schema;
}

/**
 * Article (Guía) para las páginas curatoriales /guias/[slug]: señales de autoría, frescura y E-E-A-T.
 */
export function generateGuideArticleSchema(params: {
  slug: string;
  headline: string;
  description: string;
  image: string;
  lang: SiteLang;
}) {
  const { slug, headline, description, image, lang } = params;
  const url = absoluteUrl(localizeHref(`/guias/${slug}`, lang));
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline,
    description,
    image: [absoluteUrl(image)],
    url,
    mainEntityOfPage: url,
    inLanguage: lang === "en" ? "en-US" : "es-ES",
    datePublished: "2026-12-03",
    dateModified: "2026-12-16",
    articleSection: lang === "en" ? "Collector Guides" : "Guías de Coleccionismo",
    author: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: "Javier Espinosa Martínez",
      url: absoluteUrl(localizeHref("/about", lang)),
    },
    publisher: {
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: "JARAL",
      url: absoluteUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/icon-512.png"),
        width: 512,
        height: 512,
      },
    },
  };
}

/**
 * Producto agregado / OfferCatalog para /prints con rango de precios reales del catálogo.
 */
export function generatePrintsCatalogOfferSchema(
  lang: SiteLang,
  priceRanges: Record<
    PrintFormatId,
    { min: number; max: number; editionMin: number; editionMax: number }
  >,
  printableCount: number
) {
  const isEn = lang === "en";
  const url = absoluteUrl(localizeHref("/prints", lang));
  const currency = isEn ? "USD" : "EUR";
  const toAmount = (eur: number) =>
    isEn ? `${eurToUsd(eur, DEFAULT_EUR_USD_RATE)}.00` : `${eur}.00`;

  const returnPolicy = buildMerchantReturnPolicy(lang);
  const makeDeliveryTime = (minTransit: number, maxTransit: number) => ({
    "@type": "ShippingDeliveryTime",
    handlingTime: {
      "@type": "QuantitativeValue",
      minValue: 7,
      maxValue: 10,
      unitCode: "DAY",
    },
    transitTime: {
      "@type": "QuantitativeValue",
      minValue: minTransit,
      maxValue: maxTransit,
      unitCode: "DAY",
    },
  });

  const formatOffers = (Object.keys(BASE_PRINT_FORMATS) as PrintFormatId[]).map((id) => {
    const spec = BASE_PRINT_FORMATS[id];
    const range = priceRanges[id];
    const freeIntl = range.min >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
    return {
      "@type": "Offer",
      name: isEn
        ? `${spec.nameEn} (${spec.dimensions})`
        : `${spec.name} (${spec.dimensions})`,
      price: toAmount(range.min),
      priceCurrency: currency,
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url,
      hasMerchantReturnPolicy: returnPolicy,
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: freeIntl ? "0.00" : toAmount(isEn ? 29 : 18),
          currency,
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: isEn ? ["US", "CA", "GB", "ES"] : ["ES", "DE", "FR", "GB"],
        },
        deliveryTime: isEn ? makeDeliveryTime(12, 25) : makeDeliveryTime(7, 15),
      },
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#catalog-product`,
    sku: "JE-COLLECTION",
    mpn: "JARAL-COLLECTION",
    name: isEn
      ? "JARAL Numbered Limited Edition Fine Art Prints"
      : "Láminas Fine Art de Edición Limitada JARAL",
    description: isEn
      ? `Numbered limited editions (${printableCount} artworks, 12–30 prints per edition) printed individually on matte archival cotton paper and shipped unframed worldwide in rigid protective tubes.`
      : `Ediciones limitadas numeradas (${printableCount} obras, 12 a 30 copias por obra) en papel algodón Fine Art mate de archivo con envío asegurado en tubo rígido sin marco.`,
    image: [
      absoluteUrl("/images/portfolio/fauna-naturaleza/despliegue-de-alas-en-la-cresta.jpg"),
      absoluteUrl("/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg"),
    ],
    brand: { "@type": "Brand", name: "JARAL" },
    category: isEn ? "Fine Art Photography Prints" : "Láminas Fotográficas Fine Art",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: currency,
      lowPrice: toAmount(priceRanges.estudio.min),
      highPrice: toAmount(priceRanges.coleccion.max),
      offerCount: String(printableCount),
      availability: "https://schema.org/InStock",
      hasMerchantReturnPolicy: returnPolicy,
      url,
      seller: { "@id": absoluteUrl("/#organization") },
      offers: formatOffers,
    },
  };
}

/**
 * Service schema específico para /licensing (licencias editoriales, comerciales y murales).
 */
export function generateLicensingServiceSchema(lang: SiteLang) {
  const isEn = lang === "en";
  const url = absoluteUrl(localizeHref("/licensing", lang));
  const currency = isEn ? "USD" : "EUR";
  const toAmount = (eur: number) =>
    isEn ? String(eurToUsd(eur, DEFAULT_EUR_USD_RATE)) : String(eur);

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#licensing-service`,
    name: isEn
      ? "Rights-Managed Fine Art & Documentary Photography Licensing"
      : "Licencias de Imagen Rights-Managed (TIFF 16-bit)",
    serviceType: "Rights-Managed Image Licensing",
    description: isEn
      ? "Direct Rights-Managed licensing for magazines, books, cultural publications, commercial campaigns, and large-scale corporate displays in uncompressed 16-bit TIFF resolution."
      : "Cesión directa de derechos Rights-Managed para prensa, libros, editoriales, campañas comerciales y murales corporativos en archivos TIFF de 16 bits en alta resolución.",
    url,
    image: absoluteUrl("/images/portfolio/arquitectura-urbana/paseo-nocturno-bajo-las-farolas.jpg"),
    provider: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: "Javier Espinosa Martínez",
      url: absoluteUrl(localizeHref("/about", lang)),
    },
    areaServed: isEn ? "Worldwide" : "Todo el mundo",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: isEn ? "Image Licensing Tiers" : "Modalidades de Licencia",
      itemListElement: [
        {
          "@type": "Offer",
          name: isEn ? "Editorial & Press" : "Editorial y Prensa",
          price: toAmount(60),
          priceCurrency: currency,
        },
        {
          "@type": "Offer",
          name: isEn ? "Commercial & Advertising" : "Comercial y Publicidad",
          price: toAmount(150),
          priceCurrency: currency,
        },
        {
          "@type": "Offer",
          name: isEn ? "Digital & Audiovisual" : "Digital y Audiovisual",
          price: toAmount(45),
          priceCurrency: currency,
        },
        {
          "@type": "Offer",
          name: isEn ? "Corporate Spaces & Interiors" : "Espacios Corporativos",
          price: toAmount(250),
          priceCurrency: currency,
        },
      ],
    },
  };
}

/**
 * Producto «Tarjeta Regalo» (importes fijos) para /regalar.
 */
export function generateGiftCardProductSchema(lang: SiteLang, tiersEur: number[]) {
  const isEn = lang === "en";
  const url = absoluteUrl(localizeHref("/regalar", lang));
  const currency = isEn ? "USD" : "EUR";
  const toAmount = (eur: number) => (isEn ? eurToUsd(eur, DEFAULT_EUR_USD_RATE) : eur);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#giftcard`,
    sku: "JE-GIFTCARD",
    name: isEn ? "JARAL Fine Art Gift Card" : "Tarjeta Regalo Fine Art JARAL",
    description: isEn
      ? "Digital gift card redeemable for 12 months on any numbered limited-edition print on matte archival cotton paper."
      : "Tarjeta regalo digital canjeable durante 12 meses en cualquier lámina de edición limitada en papel algodón Fine Art mate de archivo.",
    brand: { "@type": "Brand", name: "JARAL" },
    category: isEn ? "Gift Cards" : "Tarjetas Regalo",
    url,
    image: [
      absoluteUrl("/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg"),
      absoluteUrl("/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg"),
    ],
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: currency,
      lowPrice: String(toAmount(Math.min(...tiersEur))),
      highPrice: String(toAmount(Math.max(...tiersEur))),
      offerCount: String(tiersEur.length),
      priceValidUntil: "2027-12-31",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      hasMerchantReturnPolicy: buildMerchantReturnPolicy(lang),
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: "0.00",
          currency,
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: isEn ? ["US", "CA", "GB", "ES"] : ["ES", "DE", "FR", "GB", "US"],
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
        },
      },
      url,
      seller: { "@id": absoluteUrl("/#organization") },
    },
  };
}

/**
 * AboutPage con la persona como entidad principal (refuerza el Knowledge Graph del autor).
 */
export function generateAboutPageSchema(lang: SiteLang) {
  const url = absoluteUrl(localizeHref("/about", lang));
  return {
    "@context": "https://schema.org",
    "@type": ["AboutPage", "ProfilePage"],
    "@id": `${url}#aboutpage`,
    url,
    name: lang === "en" ? "About Javier Espinosa — JARAL" : "Sobre Javier Espinosa — JARAL",
    inLanguage: lang === "en" ? "en-US" : "es-ES",
    mainEntity: { "@id": absoluteUrl("/#author") },
    about: { "@id": absoluteUrl("/#author") },
    isPartOf: { "@id": absoluteUrl("/#website") },
  };
}

export function generateCategoryCollectionSchema(
  category: PhotoCategory,
  photos: Photo[],
  lang: SiteLang = "es"
) {
  const isEn = lang === "en";
  const info = CATEGORY_METADATA[category];
  const catUrl = absoluteUrl(localizeHref(`/portfolio/${category}`, lang));
  const licenseUrl = absoluteUrl(localizeHref("/licensing", lang));

  return {
    "@context": "https://schema.org",
    "@type": ["CollectionPage", "ImageGallery"],
    "@id": catUrl,
    name: isEn
      ? `${info.titleEn} — JARAL by Javier Espinosa`
      : `${info.title} (${info.titleEn}) — JARAL por Javier Espinosa`,
    alternateName: isEn ? info.title : info.titleEn,
    headline: isEn ? info.subtitleEn : info.subtitle,
    description: isEn ? info.descriptionEn : info.description,
    url: catUrl,
    inLanguage: isEn ? "en-US" : "es-ES",
    isPartOf: { "@id": absoluteUrl("/#website") },
    numberOfItems: photos.length,
    author: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: "Javier Espinosa Martínez",
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: photos.length,
      itemListElement: photos.map((raw, index) => {
        const p = getLocalizedPhoto(raw, lang);
        const itemUrl = absoluteUrl(localizeHref(`/portfolio/${p.slug}`, lang));
        return {
          "@type": "ListItem",
          position: index + 1,
          name: p.title,
          url: itemUrl,
          item: {
            "@type": "Photograph",
            name: p.title,
            url: itemUrl,
            image: absoluteUrl(p.image),
          },
        };
      }),
    },
    image: photos.map((raw) => {
      const p = getLocalizedPhoto(raw, lang);
      return {
        "@type": "ImageObject",
        name: p.title,
        caption: p.description,
        description: p.alt,
        contentUrl: absoluteUrl(p.image),
        url: absoluteUrl(localizeHref(`/portfolio/${p.slug}`, lang)),
        creditText: "Javier Espinosa Martínez",
        copyrightNotice: `© ${p.year} Javier Espinosa Martínez`,
        license: licenseUrl,
        acquireLicensePage: licenseUrl,
        creator: {
          "@type": "Person",
          name: "Javier Espinosa Martínez",
        },
      };
    }),
  };
}

export function generateProjectSchema(
  rawProject: Project,
  photos: Photo[],
  lang: SiteLang = "es"
) {
  const project = getLocalizedProject(rawProject, lang);
  const licenseUrl = absoluteUrl(localizeHref("/licensing", lang));

  const projectUrl = absoluteUrl(localizeHref(`/projects/${project.slug}`, lang));
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "@id": projectUrl,
    name: project.title,
    headline: project.subtitle,
    description: project.description,
    url: projectUrl,
    inLanguage: lang === "en" ? "en-US" : "es-ES",
    dateCreated: project.year,
    dateModified: "2026-12-16",
    isPartOf: { "@id": absoluteUrl("/#website") },
    author: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: "Javier Espinosa Martínez",
      url: absoluteUrl(localizeHref("/about", lang)),
    },
    about: project.discipline,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: photos.length,
      itemListElement: photos.map((raw, index) => {
        const p = getLocalizedPhoto(raw, lang);
        const itemUrl = absoluteUrl(localizeHref(`/portfolio/${p.slug}`, lang));
        return {
          "@type": "ListItem",
          position: index + 1,
          name: p.title,
          url: itemUrl,
          item: {
            "@type": "Photograph",
            name: p.title,
            url: itemUrl,
            image: absoluteUrl(p.image),
          },
        };
      }),
    },
    image: photos.map((raw) => {
      const p = getLocalizedPhoto(raw, lang);
      return {
        "@type": "ImageObject",
        name: p.title,
        contentUrl: absoluteUrl(p.image),
        url: absoluteUrl(localizeHref(`/portfolio/${p.slug}`, lang)),
        creditText: "Javier Espinosa Martínez",
        copyrightNotice: `© ${p.year} Javier Espinosa Martínez`,
        license: licenseUrl,
        acquireLicensePage: licenseUrl,
      };
    }),
  };
}

export function generateServiceSchema(lang: SiteLang = "es") {
  const isEn = lang === "en";
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: isEn
      ? "JARAL by Javier Espinosa — Photography Commissions & Fine Art Prints"
      : "JARAL de Javier Espinosa — Servicios Fotográficos y Obra Fine Art",
    url: absoluteUrl(localizeHref("/servicios", lang)),
    logo: absoluteUrl("/icon-512.png"),
    image: absoluteUrl("/images/portfolio/coches-rally/cruzada-sobre-el-asfalto.jpg"),
    email: SITE_CONFIG.contactEmail,
    priceRange: "€€–€€€",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tenerife",
      addressRegion: isEn ? "Canary Islands" : "Canarias",
      addressCountry: "ES",
    },
    brand: {
      "@type": "Brand",
      name: "JARAL",
      url: absoluteUrl("/"),
      logo: absoluteUrl("/icon-512.png"),
    },
    sameAs: getOfficialSameAsUrls(),
    areaServed: isEn
      ? [
          { "@type": "Place", name: "Tenerife & Canary Islands" },
          { "@type": "Country", name: "Spain" },
          { "@type": "Country", name: "United States" },
          { "@type": "Place", name: "European Union" },
        ]
      : [
          { "@type": "Place", name: "Tenerife y Canarias" },
          { "@type": "Country", name: "España" },
          { "@type": "Country", name: "Estados Unidos" },
          { "@type": "Place", name: "Unión Europea" },
        ],
    founder: {
      "@type": "Person",
      name: "Javier Espinosa Martínez",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: isEn
        ? "Author Photography Services & Archival Prints"
        : "Servicios Fotográficos de Autor",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: isEn
              ? "Historic Rally & Motorsport Photography"
              : "Fotografía de Automovilismo y Rally Histórico",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: isEn
              ? "Architecture, Interiors & Heritage Photography"
              : "Fotografía de Arquitectura, Espacios y Patrimonio",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: isEn
              ? "Documentary & Editorial Photography"
              : "Proyectos Documentales y Fotografía Editorial",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: isEn
              ? "Fine Art Prints for Collectors & Interiors"
              : "Obra Gráfica Fine Art para Coleccionismo e Interiorismo",
          },
        },
      ],
    },
  };
}

export function generateFAQSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function generateBreadcrumbSchema(
  items: { name: string; path: string }[],
  lang: SiteLang = "es"
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(localizeHref(item.path, lang)),
    })),
  };
}

export function generateCollectionListSchema({
  name,
  description,
  path,
  items,
  lang = "es",
}: {
  name: string;
  description: string;
  path: string;
  items: { name: string; path: string; image?: string }[];
  lang?: SiteLang;
}) {
  const pageUrl = absoluteUrl(localizeHref(path, lang));
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": pageUrl,
    name,
    description,
    url: pageUrl,
    inLanguage: lang === "en" ? "en-US" : "es-ES",
    isPartOf: { "@id": absoluteUrl("/#website") },
    author: { "@id": absoluteUrl("/#author") },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => {
        const itemUrl = absoluteUrl(localizeHref(item.path, lang));
        return {
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          url: itemUrl,
          ...(item.image
            ? {
                item: {
                  "@type": "CreativeWork",
                  name: item.name,
                  url: itemUrl,
                  image: absoluteUrl(item.image),
                },
              }
            : {}),
        };
      }),
    },
  };
}

export function generateArticleSchema({
  headline,
  description,
  path,
  image,
  articleSection,
  author = "Javier Espinosa Martínez",
  datePublished,
  wordCount,
  lang = "es",
}: {
  headline: string;
  description: string;
  path: string;
  image?: string;
  articleSection?: string;
  author?: string;
  datePublished?: string;
  wordCount?: number;
  lang?: SiteLang;
}) {
  const pageUrl = absoluteUrl(localizeHref(path, lang));
  const isoDate =
    datePublished && /^\d{4}-\d{2}-\d{2}/.test(datePublished.trim())
      ? datePublished.trim()
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": pageUrl,
    headline,
    description,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    inLanguage: lang === "en" ? "en-US" : "es-ES",
    ...(articleSection ? { articleSection } : {}),
    ...(image ? { image: absoluteUrl(image) } : {}),
    ...(wordCount && wordCount > 0 ? { wordCount } : {}),
    ...(isoDate ? { datePublished: isoDate } : {}),
    dateModified: isoDate && isoDate > "2026-12-16" ? isoDate : "2026-12-16",
    author: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: author,
      url: absoluteUrl(localizeHref("/about", lang)),
    },
    publisher: {
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: "JARAL",
      url: absoluteUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/icon-512.png"),
        width: 512,
        height: 512,
      },
    },
  };
}

/**
 * ContactPage con enlace directo al estudio y vías de contacto comercial / adquisiciones.
 */
export function generateContactPageSchema(lang: SiteLang) {
  const isEn = lang === "en";
  const url = absoluteUrl(localizeHref("/contact", lang));
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${url}#contactpage`,
    url,
    name: isEn
      ? "Contact & Print Inquiries — JARAL"
      : "Contacto y Consultas de Obra — JARAL",
    description: isEn
      ? "Direct inquiries for limited edition matte cotton prints, framing advice, international rigid-tube shipping, licensing, and natural-light commissions."
      : "Contacto directo para láminas en papel algodón mate, dudas de enmarcado, envíos en tubo rígido, licencias editoriales o reportajes con luz natural.",
    inLanguage: isEn ? "en-US" : "es-ES",
    mainEntity: { "@id": absoluteUrl("/#author") },
    isPartOf: { "@id": absoluteUrl("/#website") },
  };
}

export function generateHomeShowcaseSchema(
  lang: SiteLang,
  items: Array<{ title: string; slug: string; image: string }>
) {
  const isEn = lang === "en";
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": absoluteUrl("/#featured-works"),
    name: isEn
      ? "JARAL Featured Fine Art Prints & Collections"
      : "Obras Destacadas y Láminas Fine Art de JARAL",
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => {
      const itemUrl = absoluteUrl(localizeHref(`/portfolio/${item.slug}`, lang));
      return {
        "@type": "ListItem",
        position: idx + 1,
        name: item.title,
        url: itemUrl,
        item: {
          "@type": "Photograph",
          name: item.title,
          url: itemUrl,
          image: absoluteUrl(item.image),
        },
      };
    }),
  };
}
