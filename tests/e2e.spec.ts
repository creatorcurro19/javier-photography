import { createHmac } from "crypto";
import { test, expect } from "@playwright/test";
import { E2E_ADMIN_PIN, E2E_WEBHOOK_SECRET } from "../playwright.config";
import {
  decodeSoldItemsMetadata,
  encodeSoldItemsMetadata,
} from "../lib/sold-items-metadata";
import { WORKS } from "../data/works";

test.describe("Javier Espinosa Photography — Seguridad, APIs y SEO", () => {
  test("GET /api/health oculta integraciones al público y las muestra solo autenticado", async ({
    request,
  }) => {
    const publicRes = await request.get("/api/health");
    expect(publicRes.status()).toBe(200);
    const publicBody = await publicRes.json();
    expect(publicBody.ok).toBe(true);
    expect(publicBody.status).toBe("healthy");
    expect(publicBody.integrations).toBeUndefined();

    const loginRes = await request.post("/api/admin/login", {
      data: {
        username: "Javier",
        pin: E2E_ADMIN_PIN,
      },
    });
    expect(loginRes.status()).toBe(200);
    const loginBody = await loginRes.json();
    expect(loginBody.ok).toBe(true);
    expect(loginBody.token).toBeUndefined();

    const authRes = await request.get("/api/health");
    expect(authRes.status()).toBe(200);
    const body = await authRes.json();
    expect(body.ok).toBe(true);
    expect(body.status).toBe("healthy");
    expect(typeof body.integrations.stripe.configured).toBe("boolean");
    expect(typeof body.integrations.stripe.webhookConfigured).toBe("boolean");
    expect(typeof body.integrations.stripe.flagActive).toBe("boolean");
    expect(typeof body.integrations.stripe.ready).toBe("boolean");
    expect(typeof body.integrations.stripe.adaptivePricingEnabled).toBe("boolean");
    expect(typeof body.integrations.stripe.automaticTaxEnabled).toBe("boolean");
    expect(typeof body.integrations.email.resendConfigured).toBe("boolean");
    expect(typeof body.integrations.email.recipientOverride).toBe("boolean");
    expect(typeof body.integrations.whatsapp.configured).toBe("boolean");
    expect(typeof body.integrations.mobilePush.ntfyConfigured).toBe("boolean");
    expect(typeof body.integrations.mobilePush.telegramConfigured).toBe("boolean");
    expect(typeof body.integrations.mobilePush.ready).toBe("boolean");
    expect(typeof body.integrations.security.distributedRateLimit).toBe("boolean");
  });

  test("POST /api/checkout recalcula precios en servidor e impide manipulación de importes", async ({
    request,
  }) => {
    // Intento de ataque: enviar unitPrice: 1 € y totalPrice: 1 € para un Formato Galería con marco (480 + 190 = 670 €)
    const tamperedPayload = {
      orderId: "JE-2026-1234",
      customer: {
        nombre: "Coleccionista Test",
        email: "coleccionista@example.com",
        telefono: "600000000",
        direccion: "Calle Alcalá 1",
        ciudad: "Madrid",
        codigoPostal: "28014",
        pais: "España",
      },
      items: [
        {
          id: "cotorra-en-reposo-galeria-framed",
          photoId: "fn-01",
          slug: "cotorra-en-reposo",
          title: "Cotorra en Reposo",
          image: "/images/portfolio/fauna-naturaleza/cotorra-en-reposo.jpg",
          category: "fauna-naturaleza",
          format: {
            id: "galeria",
            name: "Manipulado",
            dimensions: "50 × 70 cm",
            imageDimensions: "40 × 60 cm",
            price: 1,
            framePrice: 0,
            editionLimit: 25,
          },
          framed: true,
          quantity: 1,
          unitPrice: 1,
          totalPrice: 1,
        },
      ],
      subtotal: 1,
      createdAt: new Date().toISOString(),
    };

    const res = await request.post("/api/checkout", { data: tamperedPayload });
    expect(res.status()).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.orderId).toBe("JE-2026-1234");

    // Obra inexistente debe ser rechazada con 400
    const fakePhotoRes = await request.post("/api/checkout", {
      data: {
        ...tamperedPayload,
        items: [
          {
            ...tamperedPayload.items[0],
            slug: "obra-inventada-inexistente",
            photoId: "xx-999",
            image: "/images/inexistente.jpg",
          },
        ],
      },
    });
    expect(fakePhotoRes.status()).toBe(400);

    // Formato Gran Colección deshabilitado por ISO/resolución debe ser rechazado con 400
    const disabledFormatRes = await request.post("/api/checkout", {
      data: {
        ...tamperedPayload,
        items: [
          {
            ...tamperedPayload.items[0],
            format: { ...tamperedPayload.items[0].format, id: "coleccion" },
          },
        ],
      },
    });
    expect(disabledFormatRes.status()).toBe(400);

    // Obra no comercializable como lámina (prints: false) debe ser rechazada con 400
    const nonPrintableRes = await request.post("/api/checkout", {
      data: {
        ...tamperedPayload,
        items: [
          {
            ...tamperedPayload.items[0],
            slug: "parque-de-trabajo",
            photoId: "cr-01",
            image: "/images/portfolio/coches-rally/parque-de-trabajo.jpg",
            category: "coches-rally",
          },
        ],
      },
    });
    expect(nonPrintableRes.status()).toBe(400);
  });

  test("POST /api/client-gallery valida claves en servidor y rechaza códigos inválidos", async ({
    request,
  }) => {
    const badRes = await request.post("/api/client-gallery", {
      data: { code: "CLAVE-FALSA-999" },
    });
    expect(badRes.status()).toBe(401);

    const okRes = await request.post("/api/client-gallery", {
      data: { code: "RALLY2026" },
    });
    expect(okRes.status()).toBe(200);
    const okData = await okRes.json();
    expect(okData.ok).toBe(true);
    expect(okData.gallery.code).toBe("RALLY2026");
    expect(okData.gallery.photos.length).toBeGreaterThan(0);
  });

  test("Landings SEO de servicios y sitemap XML responden con datos estructurados", async ({
    request,
  }) => {
    const slugs = [
      "fotografo-rally-motorsport",
      "fotografo-arquitectura-espacio-urbano",
      "licencias-fotografia-fauna-naturaleza",
      "copias-fine-art-coleccionismo",
    ];

    for (const slug of slugs) {
      const res = await request.get(`/servicios/${slug}`);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toContain('"@type":"Service"');
      expect(html).toContain('"@type":"FAQPage"');
    }

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const xml = await sitemapRes.text();
    expect(xml).toContain("/servicios/fotografo-rally-motorsport");
    expect(xml).toContain("/servicios/copias-fine-art-coleccionismo");
    expect(xml).toContain("/dossier");
    expect(xml).toContain("/cuaderno/observacion-fauna-600mm");
    expect(xml).toContain("/cuaderno/luz-y-bruma-en-tenerife");
    expect(xml).toContain("/cuaderno/tramo-y-asistencia-rally-historico");

    const imageSitemapRes = await request.get("/image-sitemap.xml");
    expect(imageSitemapRes.status()).toBe(200);
    const imageXml = await imageSitemapRes.text();
    expect(imageXml).toContain("http://www.google.com/schemas/sitemap-image/1.1");
    expect(imageXml).toContain("/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg");
  });

  test("Identidad de autor, índice curatorial de 100 obras y verificación de Google Search Console están presentes en SSR", async ({
    request,
  }) => {
    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    const homeHtml = await homeRes.text();
    expect(homeHtml).toContain("google-site-verification");
    expect(homeHtml).toContain('"@type":"Person"');
    expect(homeHtml).toContain('"hasOccupation":{"@type":"Occupation"');
    expect(homeHtml).toContain('"@type":["WebSite","ArtGallery"]');
    expect(homeHtml).toContain('"SearchAction"');
    // Verifica que el esquema Person principal del autor (#author) no esté duplicado en el HTML de portada
    expect(
      homeHtml.match(/"@type":"Person","@id":"https:\/\/[^"]+\/#author"/g)?.length ?? 0
    ).toBe(1);
    expect(homeHtml).toMatch(/fetchpriority="high"/i);
    expect(homeHtml).toContain("Fotografía de Naturaleza y Láminas Fine Art | JARAL");
    expect(homeHtml).toContain('aria-label="ES / EN — Switch website to English"');

    const photoRes = await request.get("/portfolio/vuelvepiedras-en-la-orilla-volcanica");
    expect(photoRes.status()).toBe(200);
    const photoHtml = await photoRes.text();
    expect(photoHtml).toMatch(
      /<meta property="og:image" content="https:\/\/[^"]+\/images\/portfolio\/fauna-naturaleza\/vuelvepiedras-en-la-orilla-volcanica\.jpg"/
    );
    expect(photoHtml).toContain('"sku":"JE-');
    expect(photoHtml).toContain('"ShippingDeliveryTime"');

    const cuadernoEsRes = await request.get("/cuaderno/observacion-fauna-600mm");
    expect(cuadernoEsRes.status()).toBe(200);
    const cuadernoEsHtml = await cuadernoEsRes.text();
    expect(cuadernoEsHtml).toContain('<meta name="robots" content="index, follow"');
    expect(cuadernoEsHtml).toContain('"@type":"BlogPosting"');
    expect(cuadernoEsHtml).toContain('"datePublished":"2026-11-28"');

    // Redirección permanente de slug legacy borrador-01 -> slug limpio
    const legacyCuadernoRes = await request.get("/cuaderno/borrador-01-observacion-fauna-600mm", {
      maxRedirects: 0,
    });
    expect(legacyCuadernoRes.status()).toBe(308);
    expect(legacyCuadernoRes.headers()["location"]).toContain("/cuaderno/observacion-fauna-600mm");

    const cuadernoEnRes = await request.get("/en/cuaderno/observacion-fauna-600mm");
    expect(cuadernoEnRes.status()).toBe(200);
    const cuadernoEnHtml = await cuadernoEnRes.text();
    expect(cuadernoEnHtml).toContain('<meta name="robots" content="index, follow"');
    expect(cuadernoEnHtml).toContain('"datePublished":"2026-11-28"');
    expect(cuadernoEnHtml).toContain("Wildlife photography at 600mm");

    const portfolioRes = await request.get("/portfolio");
    expect(portfolioRes.status()).toBe(200);
    const portfolioHtml = await portfolioRes.text();
    expect(portfolioHtml).toContain('type="search"');
    // Verifica que obras del final del archivo (más allá de las primeras 24) tengan enlace real en el HTML SSR
    expect(portfolioHtml).toContain("/portfolio/cuervo-canario-ante-las-cumbres");
    expect(portfolioHtml).toContain("/portfolio/frontal-clasico-bmw-e30");
    expect(portfolioHtml).toContain("/portfolio/siesta-en-la-medina");
  });

  test("Generador dinámico OpenGraph /api/og y Webhook de Stripe responden con éxito", async ({
    request,
  }) => {
    const ogRes = await request.get(
      "/api/og?title=Mirada+del+lince+boreal&badge=FAUNA+SALVAJE&subtitle=Sierra+de+Andújar"
    );
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()["content-type"]).toContain("image/png");
    expect(ogRes.headers()["x-robots-tag"] ?? "").not.toContain("noindex");

    const healthRobots = await request.get("/api/health");
    expect(healthRobots.headers()["x-robots-tag"]).toContain("noindex");

    // Redirecciones de obras eliminadas y rutas heredadas apuntan a 200 sin cadenas rotas
    const deletedRedirect = await request.get("/en/portfolio/vidriera-y-silueta-en-el-patio-au-11", {
      maxRedirects: 0,
    });
    expect(deletedRedirect.status()).toBe(308);
    expect(deletedRedirect.headers()["location"]).toBe("/en/portfolio/arquitectura-urbana");

    // Generador 4:5 de Pines optimizado en JPEG (horizontales con paspartú y verticales limpios a 1200px)
    const pinRes = await request.get("/api/pin-image/mar-de-dunas-al-ocaso?lang=en");
    expect(pinRes.status()).toBe(200);
    expect(pinRes.headers()["content-type"]).toContain("image/jpeg");
    expect((await pinRes.body()).byteLength).toBeGreaterThan(20_000);

    const vertPinRes = await request.get("/api/pin-image/dunas-en-el-crepusculo?lang=en");
    expect(vertPinRes.status()).toBe(200);
    expect(vertPinRes.headers()["content-type"]).toContain("image/jpeg");
    expect((await vertPinRes.body()).byteLength).toBeGreaterThan(20_000);

    const missingPinRes = await request.get("/api/pin-image/slug-que-no-existe-e2e");
    expect(missingPinRes.status()).toBe(404);

    for (const upcomingSlug of [
      "fachada-rosa-al-crepusculo-tenerife",
      "roques-de-garcia-al-ocaso",
      "verdor-entre-muros-veratos",
    ]) {
      const upRes = await request.get(`/api/pin-image/${upcomingSlug}?lang=en`);
      expect(upRes.status()).toBe(200);
      expect(upRes.headers()["content-type"]).toContain("image/jpeg");
      expect((await upRes.body()).byteLength).toBeGreaterThan(20_000);
    }

    const rssRes = await request.get("/pinterest-rss/paisajes-documental.xml");
    expect(rssRes.status()).toBe(200);
    const rssXml = await rssRes.text();
    expect(rssXml).toContain("/api/pin-image/");
    expect(rssXml).toContain('type="image/jpeg"');

    const rssAllRes = await request.get("/pinterest-rss/all.xml");
    expect(rssAllRes.status()).toBe(200);
    const rssAllXml = await rssAllRes.text();
    const guids = [...rssAllXml.matchAll(/<guid[^>]*>([^<]+)<\/guid>/g)].map((m) => m[1]);
    expect(guids.length).toBeGreaterThan(10);
    expect(new Set(guids).size).toBe(guids.length);
    expect(rssAllXml).not.toContain("tarde-dorada-entre-palmeras-tenerife");

    // Anti-duplicación Pinterest: ETag/304, ventana de 7 días sin archivo histórico y cero solapamientos entre tableros
    const etag = rssAllRes.headers()["etag"] ?? "";
    expect(etag).toBeTruthy();
    const notModRes = await request.get("/pinterest-rss/all.xml", {
      headers: { "If-None-Match": etag },
    });
    expect(notModRes.status()).toBe(304);

    const forbiddenByBoardFeed: Record<string, string[]> = {
      "arquitectura-urbana.xml": [
        "faroles-dorados-contra-el-cielo",
        "luna-creciente-sobre-el-paseo",
        "geometria-del-zellij-y-el-arco",
        "columnata-de-la-madrasa",
      ],
      "viajes-cultura.xml": [
        "siesta-en-la-medina",
        "escalinata-de-la-kasbah",
        "el-oficio-y-la-chispa",
        "soportal-de-vigas-hacia-la-fiesta",
        "tarde-dorada-entre-palmeras-tenerife",
      ],
      "paisajes-documental.xml": [
        "horizonte-de-dunas-al-atardecer",
        "mar-de-dunas-al-ocaso",
      ],
      "fauna-naturaleza.xml?start=2026-12-12": [
        "descenso-en-la-roca",
        "majestad-en-la-dehesa",
        "ciguena-entre-la-hierba",
        "despliegue-de-alas-en-la-cresta",
        "vuelvepiedras-en-la-orilla-volcanica",
        "ave-del-paraiso-al-sol",
      ],
      "coches-rally.xml": [],
    };

    const allBoardGuids: string[] = [];
    for (const [feedName, forbiddenSlugs] of Object.entries(forbiddenByBoardFeed)) {
      const fRes = await request.get(`/pinterest-rss/${feedName}`);
      expect(fRes.status()).toBe(200);
      const fEtag = fRes.headers()["etag"] ?? "";
      expect(fEtag).toBeTruthy();
      const fNotMod = await request.get(`/pinterest-rss/${feedName}`, {
        headers: { "If-None-Match": fEtag },
      });
      expect(fNotMod.status()).toBe(304);

      const fXml = await fRes.text();
      const fGuids = [...fXml.matchAll(/<guid[^>]*>([^<]+)<\/guid>/g)].map((m) => m[1]);
      expect(fGuids.length).toBeGreaterThanOrEqual(1);
      expect(fGuids.length).toBeLessThanOrEqual(16);
      expect(new Set(fGuids).size).toBe(fGuids.length);
      allBoardGuids.push(...fGuids);

      const pubDates = [...fXml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((m) => m[1]);
      expect(pubDates.some((d) => /01:00:00 GMT$/.test(d))).toBe(false);
      for (const slug of forbiddenSlugs) {
        expect(fXml).not.toContain(`/portfolio/${slug}<`);
      }
    }
    expect(new Set(allBoardGuids).size).toBe(allBoardGuids.length);

    // Verificar mockups 1000x1500 por defecto, modo legacy=1 para históricos y dimensiones RSS
    const readJpegDims = (buf: Buffer) => {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] === 0xff) {
          const m = buf[i + 1];
          if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
            return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
          }
          const segLen = buf.readUInt16BE(i + 2);
          i += 2 + Math.max(2, segLen);
        } else {
          i++;
        }
      }
      return null;
    };

    for (const mockupSlug of [
      "canario-silvestre-entre-canas",
      "cotorra-sobre-fondo-profundo",
      "vuelvepiedras-ante-la-espuma",
      "garza-real-luz-rasante",
      "zorzal-comun-sobre-musgo",
      "pareja-de-grajillas-en-pradera",
      "editorial-guia-tamanos-sobre-sofa",
      "editorial-como-enmarcar-lamina-fine-art",
      "editorial-custodios",
    ]) {
      const mRes = await request.get(`/api/pin-image/${mockupSlug}?lang=en`);
      expect(mRes.status()).toBe(200);
      expect(mRes.headers()["content-type"]).toContain("image/jpeg");
      const mBuf = await mRes.body();
      expect(mBuf.byteLength).toBeGreaterThan(40_000);
      expect(readJpegDims(mBuf)).toEqual({ width: 1000, height: 1500 });
    }

    const legRes = await request.get("/api/pin-image/canario-silvestre-entre-canas?lang=en&legacy=1");
    expect(legRes.status()).toBe(200);
    expect(readJpegDims(await legRes.body())).toEqual({ width: 1000, height: 1250 });

    const fnAllXml = await (await request.get("/pinterest-rss/fauna-naturaleza.xml?all=1")).text();
    expect(fnAllXml).toContain("/api/pin-image/canario-silvestre-entre-canas?lang=en");
    expect(fnAllXml).toContain('width="1000" height="1500"');
    expect(fnAllXml).not.toContain("Signed ");
    // El único item con COLLECTOR10 es el snapshot histórico pre-17-dic; futuros y nuevos van limpios
    const withoutHistoric = fnAllXml.replace(/<item>[\s\S]*?cisne-en-el-estanque[\s\S]*?<\/item>/g, "");
    expect(withoutHistoric).not.toContain("COLLECTOR10");

    const pdAllXml = await (await request.get("/pinterest-rss/paisajes-documental.xml?all=1")).text();
    expect(pdAllXml).toContain("/en/guias/guia-tamanos-sobre-sofa");
    expect(pdAllXml).toContain("/api/pin-image/editorial-guia-tamanos-sobre-sofa?lang=en");
    const auAllXml = await (await request.get("/pinterest-rss/arquitectura-urbana.xml?all=1")).text();
    expect(auAllXml).toContain("/en/guias/como-enmarcar-lamina-fine-art");

    const forceAllA = await (await request.get("/pinterest-rss/viajes-cultura.xml?all=1")).text();
    expect(forceAllA).not.toContain("/portfolio/escalinata-de-la-kasbah<");
    expect(forceAllA).not.toContain("/portfolio/tarde-dorada-entre-palmeras-tenerife<");
    await new Promise((r) => setTimeout(r, 1100));
    const forceAllB = await (await request.get("/pinterest-rss/viajes-cultura.xml?all=1")).text();
    const datesA = [...forceAllA.matchAll(/<pubDate>(.*?)<\/pubDate>/g)].map((m) => m[1]);
    const datesB = [...forceAllB.matchAll(/<pubDate>(.*?)<\/pubDate>/g)].map((m) => m[1]);
    expect(datesA).toEqual(datesB);

    const event = JSON.stringify({
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_mock_123",
          payment_status: "paid",
          amount_total: 25500,
          currency: "eur",
          customer_details: { email: "test-buyer@example.com" },
          metadata: {
            orderId: "JE-2026-TEST",
            customerName: "Coleccionista E2E",
          },
        },
      },
    });
    const headers = { "Content-Type": "application/json" };

    // Sin firma: un tercero no puede marcar pedidos como pagados
    const unsignedRes = await request.post("/api/webhooks/stripe", { data: event, headers });
    expect(unsignedRes.status()).toBe(400);

    // Firma falsa
    const forgedRes = await request.post("/api/webhooks/stripe", {
      data: event,
      headers: { ...headers, "Stripe-Signature": `t=${Math.floor(Date.now() / 1000)},v1=${"0".repeat(64)}` },
    });
    expect(forgedRes.status()).toBe(400);

    // Firma válida (secreto de prueba inyectado en playwright.config.ts)
    const t = Math.floor(Date.now() / 1000);
    const sig = createHmac("sha256", E2E_WEBHOOK_SECRET).update(`${t}.${event}`).digest("hex");
    const signedRes = await request.post("/api/webhooks/stripe", {
      data: event,
      headers: { ...headers, "Stripe-Signature": `t=${t},v1=${sig}` },
    });
    expect(signedRes.status()).toBe(200);
    expect((await signedRes.json()).received).toBe(true);

    // Eventos diferidos (async_payment_succeeded / async_payment_failed) y deduplicación por event.id
    for (const [idx, type] of [
      "checkout.session.async_payment_succeeded",
      "checkout.session.async_payment_failed",
    ].entries()) {
      const asyncEvent = JSON.stringify({
        id: `evt_e2e_async_${idx}`,
        type,
        data: {
          object: {
            id: `cs_test_mock_async_${idx}`,
            payment_status: type.endsWith("succeeded") ? "paid" : "unpaid",
            amount_total: 21700,
            currency: "eur",
            customer_details: { email: "test-buyer@example.com" },
            metadata: {
              orderId: `JE-2026-ASYNC-${idx}`,
              customerName: "Coleccionista UE",
              lang: "en",
            },
          },
        },
      });
      const asyncSig = createHmac("sha256", E2E_WEBHOOK_SECRET)
        .update(`${t}.${asyncEvent}`)
        .digest("hex");
      const asyncRes = await request.post("/api/webhooks/stripe", {
        data: asyncEvent,
        headers: { ...headers, "Stripe-Signature": `t=${t},v1=${asyncSig}` },
      });
      expect(asyncRes.status()).toBe(200);
      expect((await asyncRes.json()).received).toBe(true);

      // Reenvío del mismo event.id debe responder duplicate: true
      const dupRes = await request.post("/api/webhooks/stripe", {
        data: asyncEvent,
        headers: { ...headers, "Stripe-Signature": `t=${t},v1=${asyncSig}` },
      });
      expect(dupRes.status()).toBe(200);
      expect((await dupRes.json()).duplicate).toBe(true);
    }
  });

  test("Tipo de cambio /api/fx, estimación USD solo en /en y checkout bilingüe", async ({
    request,
  }) => {
    const fxRes = await request.get("/api/fx");
    expect(fxRes.status()).toBe(200);
    const fx = await fxRes.json();
    expect(fx.base).toBe("EUR");
    expect(fx.quote).toBe("USD");
    expect(typeof fx.rate).toBe("number");
    expect(fx.rate).toBeGreaterThan(0.5);
    expect(fx.rate).toBeLessThan(2);

    const printsEs = await request.get("/prints");
    expect(printsEs.status()).toBe(200);
    const printsEsHtml = await printsEs.text();
    expect(printsEsHtml).toContain("€");
    expect(printsEsHtml).not.toContain("USD");

    const printsEn = await request.get("/en/prints");
    expect(printsEn.status()).toBe(200);
    const printsEnHtml = await printsEn.text();
    expect(printsEnHtml).toContain("USD");
    expect(printsEnHtml).toContain("Free Insured US Shipping");
    expect(printsEnHtml).toContain("US Shipping, Framing");
    expect(printsEnHtml).not.toContain("To be confirmed");

    const homeEsRes = await request.get("/");
    expect(homeEsRes.status()).toBe(200);
    const homeEsHtml = await homeEsRes.text();
    expect(homeEsHtml).toContain("Fotos de luz natural");
    expect(homeEsHtml).toContain('href="/prints"');

    const workEs = await request.get("/portfolio/mirada-del-lince-boreal");
    expect(workEs.status()).toBe(200);
    const workEsHtml = await workEs.text();
    expect(workEsHtml).not.toContain("USD");
    expect(workEsHtml).toContain('name="product:price:amount"');
    expect(workEsHtml).toContain('name="product:price:currency" content="EUR"');
    expect(workEsHtml).toContain('name="product:availability" content="in stock"');
    expect(workEsHtml).toContain("https://schema.org/MerchantReturnNotPermitted");
    expect(workEsHtml).not.toContain("merchantReturnDays");

    const workEn = await request.get("/en/portfolio/mirada-del-lince-boreal");
    expect(workEn.status()).toBe(200);
    const workEnHtml = await workEn.text();
    expect(workEnHtml).toContain("USD");
    expect(workEnHtml).toContain('name="product:price:amount" content="185.00"');
    expect(workEnHtml).toContain('name="product:price:currency" content="USD"');
    expect(workEnHtml).toContain('name="product:availability" content="in stock"');
    expect(workEnHtml).toContain("$185 USD");
    expect(workEnHtml).toContain("View to scale on wall");
    expect(workEnHtml).toContain("pinterest.com/pin/create/button/");
    expect(workEnHtml).toContain('"priceCurrency":"USD"');
    expect(workEnHtml).toContain("https://schema.org/MerchantReturnNotPermitted");
    expect(workEnHtml).not.toContain("merchantReturnDays");

    // Feed XML debe coincidir exactamente en precio USD con SSR HTML y declarar plazos de envío
    const feedRes = await request.get("/catalog-feed.xml");
    expect(feedRes.status()).toBe(200);
    const feedXml = await feedRes.text();
    expect(feedXml).toContain("<g:id>JE-FN-04</g:id>");
    expect(feedXml).toContain("<g:price>185.00 USD</g:price>");
    expect(feedXml).toContain("<g:min_handling_time>7</g:min_handling_time>");
    expect(feedXml).toContain("<g:max_transit_time>20</g:max_transit_time>");

    // Condiciones/Legal/Contacto: venta final bajo pedido (sin devoluciones salvo daño acreditado) sin exponer teléfono
    const condEnHtml = await (await request.get("/en/condiciones")).text();
    expect(condEnHtml).toContain("Final Sale");
    expect(condEnHtml).toContain("48 hours");
    expect(condEnHtml).not.toContain("680");

    // Fauna sin clasificar NO debe mostrar "Conditions: Unspecified"
    const faunaUnclassified = await request.get("/en/portfolio/vuelvepiedras-en-la-orilla-volcanica");
    expect(faunaUnclassified.status()).toBe(200);
    const faunaHtml = await faunaUnclassified.text();
    expect(faunaHtml).not.toContain("Unspecified");

    // Visitante fuera de España y Latinoamérica entrando a "/" o rutas internas en español redirige 307 a "/en..."
    for (const check of [
      { path: "/", country: "US", lang: "en-US,en;q=0.9", expected: /\/en$/ },
      { path: "/", country: "CN", lang: "zh-CN,zh;q=0.9", expected: /\/en$/ },
      {
        path: "/portfolio/mirada-del-lince-boreal",
        country: "FR",
        lang: "fr-FR,fr;q=0.9",
        expected: /\/en\/portfolio\/mirada-del-lince-boreal$/,
      },
      {
        path: "/prints?tema=sahara",
        country: "DE",
        lang: "de-DE,de;q=0.9",
        expected: /\/en\/prints\?tema=sahara$/,
      },
    ]) {
      const intlRes = await request.get(check.path, {
        maxRedirects: 0,
        headers: {
          "x-vercel-ip-country": check.country,
          "accept-language": check.lang,
        },
      });
      expect(intlRes.status(), `${check.country} ${check.path}`).toBe(307);
      expect(intlRes.headers()["location"]).toMatch(check.expected);
    }

    // España y Latinoamérica permanecen en la versión en español incluso con navegador en inglés
    for (const esCheck of [
      { path: "/", country: "ES", lang: "en-US,en;q=0.9" },
      { path: "/prints", country: "MX", lang: "en-US,en;q=0.9" },
      { path: "/portfolio/mirada-del-lince-boreal", country: "AR", lang: "es-AR,es;q=0.9" },
    ]) {
      const esRes = await request.get(esCheck.path, {
        maxRedirects: 0,
        headers: {
          "x-vercel-ip-country": esCheck.country,
          "accept-language": esCheck.lang,
        },
      });
      expect(esRes.status(), `${esCheck.country} ${esCheck.path}`).toBe(200);
    }

    // Si un visitante internacional elige español manualmente (cookie), conserva la ruta española
    const cnManualEsRes = await request.get("/prints", {
      maxRedirects: 0,
      headers: {
        "x-vercel-ip-country": "CN",
        "accept-language": "zh-CN,zh;q=0.9",
        cookie: "javier_lang_pref=es",
      },
    });
    expect(cnManualEsRes.status()).toBe(200);

    // Google-InspectionTool / GoogleOther / Baiduspider desde US/CN NO deben ser redirigidos en "/" ni en rutas internas
    for (const { path, botUa, country } of [
      { path: "/", botUa: "Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)", country: "US" },
      { path: "/portfolio/mirada-del-lince-boreal", botUa: "Mozilla/5.0 AppleWebKit/537.36 (compatible; GoogleOther)", country: "US" },
      { path: "/portfolio/coches-rally", botUa: "Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)", country: "CN" },
    ]) {
      const botRes = await request.get(path, {
        maxRedirects: 0,
        headers: {
          "user-agent": botUa,
          "x-vercel-ip-country": country,
          "accept-language": "en-US,en;q=0.9",
          "sec-fetch-mode": "navigate",
        },
      });
      expect(botRes.status()).toBe(200);
    }

    // Express checkout (sin formulario previo) valida obras en servidor
    const expressRes = await request.post("/api/checkout", {
      data: {
        express: true,
        lang: "en",
        items: [
          {
            slug: "mirada-del-lince-boreal",
            photoId: "fn-04",
            format: { id: "galeria" },
            quantity: 1,
          },
        ],
      },
    });
    expect(expressRes.status()).toBe(200);
    expect((await expressRes.json()).ok).toBe(true);

    // Express checkout también funciona en español (EUR)
    const expressEsRes = await request.post("/api/checkout", {
      data: {
        express: true,
        lang: "es",
        items: [
          {
            slug: "mirada-del-lince-boreal",
            photoId: "fn-04",
            format: { id: "galeria" },
            quantity: 1,
          },
        ],
      },
    });
    expect(expressEsRes.status()).toBe(200);
    expect((await expressEsRes.json()).ok).toBe(true);

    // Retrato real del autor presente en /about y Schema Person
    const aboutRes = await request.get("/about");
    expect(aboutRes.status()).toBe(200);
    expect(await aboutRes.text()).toContain("javier-espinosa");

    // Multi-divisa EUR/USD/GBP en /api/fx y checkout expreso GBP + Pack Coleccionista (-15% 2+ obras)
    const fxMultiRes = await request.get("/api/fx");
    expect(fxMultiRes.status()).toBe(200);
    const fxMulti = await fxMultiRes.json();
    expect(fxMulti.rates.GBP).toBeGreaterThan(0.5);
    expect(fxMulti.rates.USD).toBeGreaterThan(0.5);

    const bundleGbpRes = await request.post("/api/checkout", {
      data: {
        express: true,
        lang: "en",
        currency: "gbp",
        items: [
          { slug: "mirada-del-lince-boreal", photoId: "fn-02", format: { id: "estudio" }, quantity: 1 },
          { slug: "mar-de-dunas-al-ocaso", photoId: "pd-01", format: { id: "estudio" }, quantity: 1 },
        ],
      },
    });
    expect(bundleGbpRes.status()).toBe(200);
    expect((await bundleGbpRes.json()).ok).toBe(true);

    // Tarjeta regalo (/regalar, /en/regalar y validación /api/gift-card)
    const giftPageRes = await request.get("/regalar");
    expect(giftPageRes.status()).toBe(200);
    const giftEnRes = await request.get("/en/regalar");
    expect(giftEnRes.status()).toBe(200);
    const badGiftRes = await request.post("/api/gift-card", {
      data: { amountEur: 999, recipientName: "Test", senderName: "Test" },
    });
    expect(badGiftRes.status()).toBe(400);

    // Guías SEO curatoriales ES/EN (incluidas nuevas guías de papel Fine Art, regalo y arquitectura)
    const guiasRes = await request.get("/guias");
    expect(guiasRes.status()).toBe(200);
    const guiaDetailEn = await request.get("/en/guias/guia-tamanos-sobre-sofa");
    expect(guiaDetailEn.status()).toBe(200);
    const guiaHtml = await guiaDetailEn.text();
    expect(guiaHtml).toContain('"@type":"FAQPage"');
    expect(guiaHtml).toContain("Print Sizing Guide");

    for (const guideSlug of [
      "papel-fine-art-edicion-limitada",
      "regalar-fotografia-de-autor",
      "fotografia-arquitectura-luz-natural-interiores",
    ]) {
      const gEs = await request.get(`/guias/${guideSlug}`);
      expect(gEs.status()).toBe(200);
      const gEn = await request.get(`/en/guias/${guideSlug}`);
      expect(gEn.status()).toBe(200);
      expect(await gEn.text()).toContain('"@type":"FAQPage"');
    }

    // Schemas enriquecidos en /prints (AggregateOffer), /licensing (Service + FAQPage) y /llms.txt dinámico
    expect(printsEsHtml).toContain('"@type":"AggregateOffer"');
    expect(printsEnHtml).toContain('"@type":"AggregateOffer"');

    const licSeoRes = await request.get("/licensing");
    expect(licSeoRes.status()).toBe(200);
    const licSeoHtml = await licSeoRes.text();
    expect(licSeoHtml).toContain('"@type":"Service"');
    expect(licSeoHtml).toContain('"@type":"FAQPage"');

    const llmsRes = await request.get("/llms.txt");
    expect(llmsRes.status()).toBe(200);
    const llmsTxt = await llmsRes.text();
    expect(llmsTxt).toContain(`${WORKS.length} Works`);
    expect(llmsTxt).toContain("/en/guias/papel-fine-art-edicion-limitada");
    expect(llmsTxt).toContain("/en/cuaderno/geometria-silencio-arquitectura");

    const llmsFullRes = await request.get("/llms-full.txt");
    expect(llmsFullRes.status()).toBe(200);
    expect(await llmsFullRes.text()).toContain("Complete Limited-Edition Print Catalog");

    const openAiFeedRes = await request.get("/openai-feed.jsonl");
    expect(openAiFeedRes.status()).toBe(200);
    const feedLines = (await openAiFeedRes.text()).trim().split("\n");
    expect(feedLines.length).toBeGreaterThanOrEqual(112);
    const firstProduct = JSON.parse(feedLines[0]);
    expect(firstProduct.seller_name).toBe("JARAL");
    expect(firstProduct.enable_search).toBe(true);
    expect(firstProduct.price).toContain("USD");
    expect(firstProduct.return_window).toBe(0);

    // Integridad global de entidad JSON-LD (#website y #organization presentes en fichas, tienda y guías)
    expect(printsEsHtml).toContain('"@type":["OnlineStore","ArtGallery"]');
    expect(printsEsHtml).toContain('"@type":["WebSite","ArtGallery"]');
    expect(workEnHtml).toContain('"@type":["OnlineStore","ArtGallery"]');
    expect(guiaHtml).toContain('"@type":["OnlineStore","ArtGallery"]');
    expect(condEnHtml).toContain("MerchantReturnNotPermitted");
    expect(condEnHtml).not.toContain("30-day return");
    expect(condEnHtml).not.toContain("14-day");

    // Jerarquía H2 en galerías de categoría, descripción completa en /en/about y feed Merchant Center completo
    const catArchHtml = await (await request.get("/portfolio/arquitectura-urbana")).text();
    expect(catArchHtml).toContain("<h2");
    const aboutEnHtml = await (await request.get("/en/about")).text();
    expect(aboutEnHtml).toContain("Sahara, wildlife, and volcanic landscapes.");
    const catalogXmlTxt = await (await request.get("/catalog-feed.xml")).text();
    expect(catalogXmlTxt).toContain("<g:return_policy_label>no-returns-final-sale</g:return_policy_label>");
    expect(catalogXmlTxt).toContain("<g:country>DE</g:country>");
    expect(catalogXmlTxt).toContain("<g:country>ES</g:country>");

    // Títulos de guías/cuaderno conservan | JARAL y descripciones de serie no se truncan en preposición
    expect(await (await request.get("/guias")).text()).toContain(" | JARAL</title>");
    expect(await (await request.get("/cuaderno/observacion-fauna-600mm")).text()).toContain(" | JARAL</title>");
    const volProjectHtml = await (await request.get("/projects/entre-la-bruma-y-el-volcan")).text();
    expect(volProjectHtml).not.toContain("acantilados de.");

    // /opengraph-image y /sitemap.xml sin fechas futuras
    const ogStaticRes = await request.get("/opengraph-image");
    expect(ogStaticRes.status()).toBe(200);
    expect(ogStaticRes.headers()["content-type"]).toContain("image/png");

    const smTxt = await (await request.get("/sitemap.xml")).text();
    expect(smTxt).not.toContain("<lastmod>2027-");

    const imgSmTxt = await (await request.get("/image-sitemap.xml")).text();
    expect(imgSmTxt).toContain("/en/prints</loc>");
    expect(imgSmTxt).toContain("/en/guias/guia-tamanos-sobre-sofa</loc>");

    const robotsAiTxt = await (await request.get("/robots.txt")).text();
    expect(robotsAiTxt).toContain("OAI-SearchBot");
    expect(robotsAiTxt).toContain("Allow: /openai-feed.jsonl");

    // /api/subscribe responde errores en inglés cuando lang="en"
    const badSubEn = await request.post("/api/subscribe", {
      data: { email: "invalid-email", consent: true, lang: "en" },
    });
    expect(badSubEn.status()).toBe(400);
    expect((await badSubEn.json()).error).toContain("valid email");

    // Obra con Gran Colección deshabilitado por ISO 6400: Schema debe publicar 2 ofertas y mostrar motivo
    const limitedWorkEn = await request.get("/en/portfolio/cotorra-en-reposo");
    expect(limitedWorkEn.status()).toBe(200);
    const limitedHtml = await limitedWorkEn.text();
    expect(limitedHtml).toContain('"offerCount":"2"');
    expect(limitedHtml).toContain("ISO 6400");

    // Dossier bilingüe sin rango duplicado Ed. 25-25 y con USD
    const dossierEn = await request.get("/en/dossier");
    expect(dossierEn.status()).toBe(200);
    const dossierHtml = await dossierEn.text();
    expect(dossierHtml).not.toContain("25–25");
    expect(dossierHtml).toContain("USD");

    const checkoutEnRes = await request.post("/api/checkout", {
      data: {
        lang: "en",
        orderId: "JE-2026-8888",
        customer: {
          nombre: "US Collector",
          email: "collector@example.com",
          telefono: "+1 555 0100",
          direccion: "350 5th Ave",
          ciudad: "New York",
          codigoPostal: "10118",
          pais: "United States",
        },
        shippingZone: "internacional",
        items: [
          {
            id: "mirada-del-lince-boreal-galeria-print",
            photoId: "fn-02",
            slug: "mirada-del-lince-boreal",
            title: "Mirada del lince boreal",
            image: "/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg",
            category: "fauna-naturaleza",
            format: {
              id: "galeria",
              name: "Gallery Format",
              dimensions: "50 × 70 cm",
              imageDimensions: "40 × 60 cm",
              price: 185,
              framePrice: 0,
              editionLimit: 25,
            },
            framed: false,
            quantity: 1,
            unitPrice: 185,
            totalPrice: 185,
          },
        ],
        subtotal: 185,
        shippingCost: 28,
        total: 213,
      },
    });
    expect(checkoutEnRes.status()).toBe(200);
    const checkoutEn = await checkoutEnRes.json();
    expect(checkoutEn.ok).toBe(true);
    expect(checkoutEn.orderId).toBe("JE-2026-8888");

    const checkoutEuRes = await request.post("/api/checkout", {
      data: {
        lang: "en",
        orderId: "JE-2026-8889",
        customer: {
          nombre: "EU Collector",
          email: "eu@example.com",
          telefono: "+33 600000000",
          direccion: "10 Rue de Rivoli",
          ciudad: "Paris",
          codigoPostal: "75001",
          pais: "France",
        },
        shippingZone: "europa",
        items: [
          {
            id: "mirada-del-lince-boreal-galeria-print",
            photoId: "fn-02",
            slug: "mirada-del-lince-boreal",
            title: "Mirada del lince boreal",
            image: "/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg",
            category: "fauna-naturaleza",
            format: {
              id: "galeria",
              name: "Gallery Format",
              dimensions: "50 × 70 cm",
              imageDimensions: "40 × 60 cm",
              price: 185,
              framePrice: 0,
              editionLimit: 25,
            },
            framed: false,
            quantity: 1,
            unitPrice: 185,
            totalPrice: 185,
          },
        ],
        subtotal: 185,
        shippingCost: 32,
        total: 217,
      },
    });
    expect(checkoutEuRes.status()).toBe(200);
    expect((await checkoutEuRes.json()).ok).toBe(true);
  });

  test("Versión App PWA de /admin y endpoint protegido de prueba push", async ({
    request,
  }) => {
    const manifestRes = await request.get("/admin/manifest.webmanifest");
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.id).toBe("/admin");
    expect(manifest.start_url).toBe("/admin?tab=inbox");
    expect(manifest.display).toBe("standalone");
    expect(manifest.short_name).toBe("J.E. Admin");

    const swRes = await request.get("/admin-sw.js");
    expect(swRes.status()).toBe(200);
    const swText = await swRes.text();
    expect(swText).toContain("/admin?tab=inbox");

    const adminRes = await request.get("/admin?tab=inbox");
    expect(adminRes.status()).toBe(200);
    const adminHtml = await adminRes.text();
    expect(adminHtml).toContain("/admin/manifest.webmanifest");
    expect(adminHtml).toContain("mobile-web-app-capable");
    expect(adminHtml).toContain("apple-mobile-web-app-title");
    expect(adminHtml).toContain("apple-mobile-web-app-status-bar-style");
    expect(adminHtml).toContain("J.E. Admin");
    expect(adminHtml).not.toContain("<footer");

    const unauthTest = await request.post("/api/admin/notify-test");
    expect(unauthTest.status()).toBe(401);

    const unauthInboxPatch = await request.patch("/api/admin/inbox", {
      data: { id: "fake-id", status: "pendiente" },
    });
    expect(unauthInboxPatch.status()).toBe(401);

    const unauthTgDetect = await request.post("/api/admin/telegram-detect", {
      data: { token: "123456:test" },
    });
    expect(unauthTgDetect.status()).toBe(401);

    const probeEnv = await request.get("/.env");
    expect(probeEnv.status()).toBe(403);

    const probeWp = await request.get("/wp-login.php");
    expect(probeWp.status()).toBe(403);

    const probeGit = await request.get("/.git/config");
    expect(probeGit.status()).toBe(403);

    const crossSiteLogin = await request.post("/api/admin/login", {
      headers: { Origin: "https://evil.example" },
      data: { username: "Javier", pin: E2E_ADMIN_PIN },
    });
    expect(crossSiteLogin.status()).toBe(403);

    const crossSiteOrder = await request.post("/api/order", {
      headers: { Origin: "https://evil.example" },
      data: { ok: false },
    });
    expect(crossSiteOrder.status()).toBe(403);

    // Verificar revocación real de sesión en servidor al cerrar sesión
    const loginRes = await request.post("/api/admin/login", {
      data: { username: "Javier", pin: E2E_ADMIN_PIN },
    });
    expect(loginRes.status()).toBe(200);
    const setCookieHeader = loginRes.headers()["set-cookie"] || "";
    const cookiePair = setCookieHeader.split(";")[0];
    expect(cookiePair).toContain("admin_session=je_admin_v2.");

    const worksRes = await request.get("/api/admin/works");
    expect(worksRes.status()).toBe(200);
    const worksBody = await worksRes.json();
    expect(worksBody.ok).toBe(true);
    expect(worksBody.siteSettings.showCuaderno).toBe(true);
    expect(Array.isArray(worksBody.cuadernoPosts)).toBe(true);
    expect(worksBody.cuadernoPosts.length).toBeGreaterThanOrEqual(3);
    expect(worksBody.cuadernoPosts[0].en?.title).toBeTruthy();

    const invalidInboxStatus = await request.patch("/api/admin/inbox", {
      data: { id: "inbox-inexistente", status: "hacked_status" },
    });
    expect(invalidInboxStatus.status()).toBe(400);

    const missingInboxId = await request.patch("/api/admin/inbox", {
      data: { status: "pendiente" },
    });
    expect(missingInboxId.status()).toBe(400);

    const logoutRes = await request.post("/api/admin/logout");
    expect(logoutRes.status()).toBe(200);

    // Reenviar la cookie antigua explícitamente tras logout debe fallar
    const replayCheck = await request.get("/api/admin/works", {
      headers: { Cookie: cookiePair },
    });
    expect(replayCheck.status()).toBe(401);

    const cspHeaders = adminRes.headers();
    expect(cspHeaders["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(cspHeaders["cross-origin-opener-policy"]).toBe("same-origin");
    expect(cspHeaders["x-permitted-cross-domain-policies"]).toBe("none");
  });

  test("Guardias permanentes anti-regresión SEO e indexación", async ({ request }) => {
    // 1. Ninguna página noindex debe emitir <link rel="canonical"> ni <link rel="alternate" hrefLang>
    for (const path of ["/admin", "/cliente", "/en/cliente", "/links", "/en/links"]) {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toContain("noindex");
      expect(html).not.toMatch(/<link rel="canonical"/i);
      expect(html).not.toMatch(/<link rel="alternate" hrefLang=/i);
    }

    // 2. robots.txt permite imágenes públicas/OG/pins y no bloquea /cliente (que usa noindex)
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("Allow: /api/og");
    expect(robotsTxt).toContain("Allow: /api/pin-image/");
    expect(robotsTxt).toContain("Disallow: /_next/image");
    expect(robotsTxt).not.toContain("Disallow: /cliente");
    expect(robotsTxt).not.toContain("Disallow: /en/cliente");

    // 3. Google-InspectionTool, GoogleOther y AI search bots reciben 200 en "/" incluso desde US + navigate
    for (const ua of [
      "Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)",
      "Mozilla/5.0 (compatible; GoogleOther)",
      "FeedFetcher-Google; (+http://www.google.com/feedfetcher.html)",
      "Mozilla/5.0 (compatible; OAI-SearchBot/1.0)",
    ]) {
      const rootBot = await request.get("/", {
        maxRedirects: 0,
        headers: {
          "user-agent": ua,
          "x-vercel-ip-country": "US",
          "accept-language": "en-US,en;q=0.9",
          "sec-fetch-mode": "navigate",
        },
      });
      expect(rootBot.status()).toBe(200);
    }

    // 4. Todas las redirecciones heredadas/borradas (ES y EN) apuntan sin cadenas a HTTP 200
    for (const legacyUrl of [
      "/portfolio/gamo-en-el-encinar-fn-22",
      "/en/portfolio/gamo-en-el-encinar-fn-22",
      "/portfolio/gamo-en-el-encinar",
      "/en/portfolio/gamo-en-el-encinar",
      "/portfolio/refugio-en-la-luz-marrakech",
      "/en/portfolio/refugio-en-la-luz-marrakech",
      "/portfolio/el-esfuerzo-del-portador-vc-47",
      "/en/portfolio/el-esfuerzo-del-portador-vc-47",
      "/projects/la-gomera",
      "/en/projects/la-gomera",
    ]) {
      const hop1 = await request.get(legacyUrl, { maxRedirects: 0 });
      expect(hop1.status()).toBe(308);
      const loc = hop1.headers()["location"];
      expect(loc).toBeTruthy();
      const hop2 = await request.get(loc, { maxRedirects: 0 });
      expect(hop2.status()).toBe(200);
    }

    // 5. Validación estricta de cantidades fraccionarias, acumulación de stock, feeds y rel="nofollow"
    const floatQtyRes = await request.post("/api/checkout", {
      headers: { "x-forwarded-for": "203.0.113.11" },
      data: {
        express: true,
        items: [{ slug: "mirada-del-lince-boreal", format: { id: "estudio" }, quantity: 1.5 }],
      },
    });
    expect(floatQtyRes.status()).toBe(400);

    const dupBypassRes = await request.post("/api/checkout", {
      headers: { "x-forwarded-for": "203.0.113.12" },
      data: {
        express: true,
        items: [
          { slug: "mirada-del-lince-boreal", format: { id: "estudio" }, quantity: 8 },
          { slug: "mirada-del-lince-boreal", format: { id: "galeria" }, quantity: 8 },
        ],
      },
    });
    expect(dupBypassRes.status()).toBe(400);

    const badCurrencyRes = await request.post("/api/checkout", {
      headers: { "x-forwarded-for": "203.0.113.13" },
      data: {
        express: true,
        currency: "jpy",
        items: [{ slug: "mirada-del-lince-boreal", format: { id: "estudio" }, quantity: 1 }],
      },
    });
    expect(badCurrencyRes.status()).toBe(400);

    const rssLangEnRes = await request.get("/pinterest-rss/all?lang=en", { maxRedirects: 0 });
    expect(rssLangEnRes.status()).toBe(200);

    for (const seoRoute of [
      "/licensing",
      "/servicios",
      "/servicios/fotografo-rally-motorsport",
      "/servicios/copias-fine-art-coleccionismo",
      "/en/servicios/fotografo-rally-motorsport",
    ]) {
      const seoRes = await request.get(seoRoute);
      expect(seoRes.status()).toBe(200);
      const seoHtml = await seoRes.text();
      const qLinks = [
        ...seoHtml.matchAll(
          /<a\b[^>]*href="(?:\/en)?\/(?:contact\?[^"]+|prints\?[^"]+|cliente)"[^>]*>/gi
        ),
      ].map((m) => m[0]);
      expect(qLinks.length).toBeGreaterThan(0);
      expect(qLinks.every((a) => /\bnofollow\b/i.test(a))).toBe(true);
    }

    // 6. Metadatos compactos de tirada para webhook Stripe y límite de intentos (429)
    const encodedMeta = encodeSoldItemsMetadata([
      { photoId: "fn-02", quantity: 1 },
      { photoId: "fn-02", quantity: 2 },
      { photoId: "pd-01", quantity: 1 },
      { photoId: "bad-float", quantity: 1.5 },
      { photoId: "bad-zero", quantity: 0 },
    ]);
    expect(encodedMeta.soldItems).toBe("fn-02:3,pd-01:1");
    expect(decodeSoldItemsMetadata(encodedMeta)).toEqual([
      { photoId: "fn-02", quantity: 3 },
      { photoId: "pd-01", quantity: 1 },
    ]);

    const manyItems = Array.from({ length: 65 }, (_, i) => ({
      photoId: `obra-larga-catalogo-${i}`,
      quantity: (i % 3) + 1,
    }));
    const chunkedMeta = encodeSoldItemsMetadata(manyItems);
    expect(chunkedMeta.soldItems.length).toBeLessThanOrEqual(480);
    expect(chunkedMeta.soldItems2?.length ?? 0).toBeGreaterThan(0);
    expect(decodeSoldItemsMetadata(chunkedMeta)).toEqual(manyItems);

    for (let i = 0; i < 12; i++) {
      const tryRes = await request.post("/api/client-gallery", {
        headers: { "x-forwarded-for": "203.0.113.77" },
        data: { code: "INVALID-CODE" },
      });
      expect(tryRes.status()).toBe(401);
    }
    const lockedRes = await request.post("/api/client-gallery", {
      headers: { "x-forwarded-for": "203.0.113.77" },
      data: { code: "INVALID-CODE" },
    });
    expect(lockedRes.status()).toBe(429);
    expect(Number(lockedRes.headers()["retry-after"])).toBeGreaterThan(0);
  });

  test("Contador de impresiones reales, filtros anti-bot/autor, deduplicación y pestaña /admin?tab=analytics", async ({
    request,
    playwright,
    browser,
  }) => {
    const anonCtx = await playwright.request.newContext();
    const realUa =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

    try {
      // 0. Los listados públicos incluyen marcadores data-track-photo para observar impresiones reales
      const homeHtml = await (await anonCtx.get("/")).text();
      expect(homeHtml).toContain("data-track-photo=");
      const faunaHtml = await (await anonCtx.get("/portfolio/fauna-naturaleza")).text();
      expect(faunaHtml).toContain("data-track-photo=");
      const printsHtml = await (await anonCtx.get("/prints")).text();
      expect(printsHtml).toContain("data-track-photo=");

      // 1. Endpoints admin protegidos sin sesión
      const unauthGet = await anonCtx.get("/api/admin/analytics");
      expect(unauthGet.status()).toBe(401);

      const unauthPost = await anonCtx.post("/api/admin/analytics", {
        data: { action: "set-author-ignore", enabled: true },
      });
      expect(unauthPost.status()).toBe(401);

      // 2. Filtros de fiabilidad: bots, prefetch de Next.js, rutas privadas y cookie de autor
      const botRes = await anonCtx.post("/api/metrics/impression", {
        headers: {
          "User-Agent": "Googlebot/2.1 (+http://www.google.com/bot.html)",
          "Content-Type": "application/json",
        },
        data: {
          sessionId: "e2e-bot-session-01",
          pathname: "/portfolio/mirada-del-lince-boreal",
          pageView: true,
        },
      });
      expect(botRes.status()).toBe(200);
      expect(await botRes.json()).toMatchObject({
        ok: true,
        recorded: false,
        skippedReason: "bot",
      });

      for (const scraperUa of [
        "android",
        "Dalvik/2.1.0 (Linux; U; Android 9.0; ZTE BA520 Build/MRA58K)",
      ]) {
        const scraperRes = await anonCtx.post("/api/metrics/impression", {
          headers: {
            "User-Agent": scraperUa,
            "Content-Type": "application/json",
          },
          data: {
            sessionId: "e2e-scraper-session-01",
            pathname: "/portfolio/mirada-del-lince-boreal",
            pageView: true,
          },
        });
        expect(scraperRes.status()).toBe(200);
        expect(await scraperRes.json()).toMatchObject({
          ok: true,
          recorded: false,
          skippedReason: "bot",
        });
      }

      const prefetchRes = await anonCtx.post("/api/metrics/impression", {
        headers: {
          "User-Agent": realUa,
          "next-router-prefetch": "1",
          "Content-Type": "application/json",
        },
        data: {
          sessionId: "e2e-prefetch-session-01",
          pathname: "/portfolio/mirada-del-lince-boreal",
          pageView: true,
        },
      });
      expect(prefetchRes.status()).toBe(200);
      expect(await prefetchRes.json()).toMatchObject({
        ok: true,
        recorded: false,
        skippedReason: "prefetch",
      });

      const adminPathRes = await anonCtx.post("/api/metrics/impression", {
        headers: {
          "User-Agent": realUa,
          "Content-Type": "application/json",
        },
        data: {
          sessionId: "e2e-priv-session-01",
          pathname: "/admin",
          pageView: true,
        },
      });
      expect(adminPathRes.status()).toBe(200);
      expect(await adminPathRes.json()).toMatchObject({
        ok: true,
        recorded: false,
        skippedReason: "private-route",
      });

      const ignoreCookieRes = await anonCtx.post("/api/metrics/impression", {
        headers: {
          "User-Agent": realUa,
          Cookie: "jaral_author_ignore=1",
          "Content-Type": "application/json",
        },
        data: {
          sessionId: "e2e-author-device-01",
          pathname: "/portfolio/mirada-del-lince-boreal",
          pageView: true,
        },
      });
      expect(ignoreCookieRes.status()).toBe(200);
      expect(await ignoreCookieRes.json()).toMatchObject({
        ok: true,
        recorded: false,
        skippedReason: "author-device",
      });

      // 3. Visita real + impresiones de galería + intención de print (y deduplicación 30 min)
      const sessionId = `e2e-real-${Date.now()}`;
      const realHitRes = await anonCtx.post("/api/metrics/impression", {
        headers: {
          "User-Agent": realUa,
          "x-vercel-ip-country": "ES",
          "Content-Type": "application/json",
        },
        data: {
          sessionId,
          pathname: "/portfolio/mirada-del-lince-boreal",
          referrer: "https://www.google.com/",
          pageView: true,
          cardSlugs: ["vuelvepiedras-en-la-orilla-volcanica"],
          setImprIds: ["silencio-del-desierto-trio"],
          printIntentSlug: "mirada-del-lince-boreal",
          setEvent: {
            kind: "room_switch",
            setId: "silencio-del-desierto-trio",
            roomId: "mediterraneo",
          },
        },
      });
      expect(realHitRes.status()).toBe(200);
      expect(await realHitRes.json()).toMatchObject({
        ok: true,
        recorded: true,
        applied: {
          pageViews: 1,
          workViews: 1,
          cardImpressions: 1,
          printIntents: 1,
          setImpressions: 1,
          roomSwitches: 1,
        },
      });

      const dupHitRes = await anonCtx.post("/api/metrics/impression", {
        headers: {
          "User-Agent": realUa,
          "Content-Type": "application/json",
        },
        data: {
          sessionId,
          pathname: "/portfolio/mirada-del-lince-boreal",
          pageView: true,
          cardSlugs: ["vuelvepiedras-en-la-orilla-volcanica"],
          printIntentSlug: "mirada-del-lince-boreal",
        },
      });
      expect(dupHitRes.status()).toBe(200);
      expect(await dupHitRes.json()).toMatchObject({
        ok: true,
        recorded: false,
        skippedReason: "dedup",
      });

      const shareHitRes = await anonCtx.post("/api/metrics/impression", {
        headers: {
          "User-Agent": realUa,
          "Content-Type": "application/json",
        },
        data: {
          sessionId,
          pathname: "/prints",
          setEvent: {
            kind: "wall_share",
            setId: "silencio-del-desierto-trio",
            roomId: "mediterraneo",
          },
        },
      });
      expect(shareHitRes.status()).toBe(200);
      expect(await shareHitRes.json()).toMatchObject({
        ok: true,
        recorded: true,
        applied: {
          wallShares: 1,
        },
      });

      const setAddHitRes = await anonCtx.post("/api/metrics/impression", {
        headers: {
          "User-Agent": realUa,
          "Content-Type": "application/json",
        },
        data: {
          sessionId,
          pathname: "/prints",
          setEvent: {
            kind: "set_add",
            setId: "silencio-del-desierto-trio",
            roomId: "mediterraneo",
          },
        },
      });
      expect(setAddHitRes.status()).toBe(200);
      expect(await setAddHitRes.json()).toMatchObject({
        ok: true,
        recorded: true,
        applied: {
          setAdds: 1,
        },
      });
    } finally {
      await anonCtx.dispose();
    }

    // 4. Sesión autenticada de administrador: rechaza auto-tracking y expone informe completo
    const loginRes = await request.post("/api/admin/login", {
      data: { username: "Javier", pin: E2E_ADMIN_PIN },
    });
    expect(loginRes.status()).toBe(200);

    const selfTrackRes = await request.post("/api/metrics/impression", {
      headers: {
        "User-Agent": realUa,
        "Content-Type": "application/json",
      },
      data: {
        sessionId: "e2e-admin-self-01",
        pathname: "/portfolio/mirada-del-lince-boreal",
        pageView: true,
      },
    });
    expect(selfTrackRes.status()).toBe(200);
    expect(await selfTrackRes.json()).toMatchObject({
      ok: true,
      recorded: false,
      skippedReason: "author-session",
    });

    // 5. Enlace 1-clic ?jaral_ignore=1 persiste exclusión en cookie + localStorage y limpia la URL
    const optOutCtx = await browser.newContext();
    try {
      const optPage = await optOutCtx.newPage();
      let metricPosted = false;
      optPage.on("request", (req) => {
        if (req.url().includes("/api/metrics/impression") && req.method() === "POST") {
          metricPosted = true;
        }
      });
      await optPage.goto("/prints?jaral_ignore=1", { waitUntil: "networkidle" });
      await optPage.waitForTimeout(900);
      expect(optPage.url()).not.toContain("jaral_ignore");
      expect(metricPosted).toBe(false);
      const storedFlag = await optPage.evaluate(() => ({
        cookie: document.cookie,
        ls: window.localStorage.getItem("jaral_analytics_ignore"),
      }));
      expect(storedFlag.cookie).toContain("jaral_author_ignore=1");
      expect(storedFlag.ls).toBe("1");
    } finally {
      await optOutCtx.close();
    }

    const cleanReportRes = await request.get(
      "/api/admin/analytics?range=all&baseline=1&clean=1"
    );
    expect(cleanReportRes.status()).toBe(200);
    const cleanBody = await cleanReportRes.json();
    expect(cleanBody.ok).toBe(true);
    expect(cleanBody.report.kvConfigured).toBe(false);
    expect(cleanBody.report.authorIgnoredCookie).toBe(true);
    expect(cleanBody.report.summary.legacyVisitors).toBe(78);
    expect(cleanBody.report.summary.legacyPageviews).toBe(190);
    expect(cleanBody.report.summary.livePageviews).toBeGreaterThanOrEqual(1);
    expect(cleanBody.report.summary.cardImpressions).toBeGreaterThanOrEqual(1);
    expect(cleanBody.report.summary.workViews).toBeGreaterThanOrEqual(1);
    expect(cleanBody.report.summary.printIntents).toBeGreaterThanOrEqual(1);
    expect(cleanBody.report.summary.setImpressions).toBeGreaterThanOrEqual(1);
    expect(cleanBody.report.summary.setAdds).toBeGreaterThanOrEqual(1);
    expect(cleanBody.report.summary.wallShares).toBeGreaterThanOrEqual(1);
    expect(cleanBody.report.summary.roomSwitches).toBeGreaterThanOrEqual(1);

    const setRow = cleanBody.report.curatedSets.find(
      (s: { id: string }) => s.id === "silencio-del-desierto-trio"
    );
    expect(setRow).toBeTruthy();
    expect(setRow.impressions).toBeGreaterThanOrEqual(1);
    expect(setRow.shares).toBeGreaterThanOrEqual(1);
    expect(setRow.adds).toBeGreaterThanOrEqual(1);

    const medRoom = cleanBody.report.mockupRooms.find(
      (r: { id: string }) => r.id === "mediterraneo"
    );
    expect(medRoom).toBeTruthy();
    expect(medRoom.count).toBeGreaterThanOrEqual(1);

    const linceRow = cleanBody.report.works.find(
      (w: { slug: string }) => w.slug === "mirada-del-lince-boreal"
    );
    expect(linceRow).toBeTruthy();
    expect(linceRow.workViews).toBeGreaterThanOrEqual(1);
    expect(linceRow.printIntents).toBeGreaterThanOrEqual(1);

    const vuelveRow = cleanBody.report.works.find(
      (w: { slug: string }) => w.slug === "vuelvepiedras-en-la-orilla-volcanica"
    );
    expect(vuelveRow).toBeTruthy();
    expect(vuelveRow.cardImpressions).toBeGreaterThanOrEqual(1);

    const fullReportRes = await request.get(
      "/api/admin/analytics?range=all&baseline=1&clean=0"
    );
    expect(fullReportRes.status()).toBe(200);
    const fullBody = await fullReportRes.json();
    expect(fullBody.report.summary.legacyVisitors).toBe(155);
    expect(fullBody.report.summary.legacyPageviews).toBe(762);

    const setIgnoreRes = await request.post("/api/admin/analytics", {
      data: { action: "set-author-ignore", enabled: true },
    });
    expect(setIgnoreRes.status()).toBe(200);
    expect((await setIgnoreRes.json()).authorIgnoredCookie).toBe(true);
    expect(setIgnoreRes.headers()["set-cookie"] ?? "").toContain(
      "jaral_author_ignore=1"
    );

    const clearIgnoreRes = await request.post("/api/admin/analytics", {
      data: { action: "set-author-ignore", enabled: false },
    });
    expect(clearIgnoreRes.status()).toBe(200);
    expect((await clearIgnoreRes.json()).authorIgnoredCookie).toBe(false);
    expect(clearIgnoreRes.headers()["set-cookie"] ?? "").toContain(
      "jaral_author_ignore=0"
    );

    // 5. Las rutas SSR /admin?tab=analytics y /admin?tab=series responden 200 autenticado y sin errores
    const adminAnalyticsPage = await request.get("/admin?tab=analytics");
    expect(adminAnalyticsPage.status()).toBe(200);
    const adminAnalyticsHtml = await adminAnalyticsPage.text();
    expect(adminAnalyticsHtml).toContain("Panel de Gestión");

    const adminSeriesPage = await request.get("/admin?tab=series");
    expect(adminSeriesPage.status()).toBe(200);
    const adminSeriesHtml = await adminSeriesPage.text();
    expect(adminSeriesHtml).toContain("Panel de Gestión");
  });

  test("Curated Gallery Wall Sets (-15%): /prints, /en/prints y /projects/[slug] permiten añadir el set completo en un clic", async ({
    page,
    request,
  }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    // 1. Verificar SSR en /prints (6 sets) y /en/prints
    for (const url of ["/prints", "/en/prints"]) {
      const res = await request.get(url);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toContain('data-curated-set="silencio-del-desierto-trio"');
      expect(html).toContain('data-curated-set="canarios-tenerife-diptico"');
      expect(html).toContain('data-curated-set="marrakech-arquitectura-trio"');
      expect(html).toContain('data-curated-set="entre-la-bruma-y-el-volcan-trio"');
      expect(html).toContain('data-curated-set="claroscuro-botanico-diptico"');
      expect(html).toContain('data-curated-set="serenidad-atlantica-diptico"');
      expect(html).not.toContain("/projects/undefined");
    }

    // 2. Verificar SSR en las 4 series con set propio (+ serie sin set)
    const seriesExpectations = [
      {
        url: "/en/projects/silencio-del-desierto",
        expectedSet: "silencio-del-desierto-trio",
        expectedTitle: "The Silence of the Desert",
      },
      {
        url: "/en/projects/biodiversidad-canaria",
        expectedSet: "canarios-tenerife-diptico",
        expectedTitle: "Atlantic Canaries in Golden Light",
      },
      {
        url: "/en/projects/medina-y-kasbah",
        expectedSet: "marrakech-arquitectura-trio",
        expectedTitle: "Marrakech Geometry &amp; Shadow",
      },
      {
        url: "/en/projects/entre-la-bruma-y-el-volcan",
        expectedSet: "entre-la-bruma-y-el-volcan-trio",
        expectedTitle: "Laurel Mist, Volcano &amp; Ocean",
      },
    ];

    for (const item of seriesExpectations) {
      const res = await request.get(item.url);
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html).toContain(`data-curated-set="${item.expectedSet}"`);
      expect(html).toContain(item.expectedTitle);
    }

    const noSetRes = await request.get("/projects/custodios");
    expect(noSetRes.status()).toBe(200);
    expect(await noSetRes.text()).not.toContain("data-curated-set=");

    // 3. Flujo real en navegador sobre /prints: Gran Colección en Marrakech y 1-click set en Sáhara
    await page.goto("/prints", { waitUntil: "domcontentloaded" });

    const marrakechCard = page.locator(
      '[data-curated-set="marrakech-arquitectura-trio"]'
    );
    await expect(marrakechCard).toBeVisible();
    await expect(marrakechCard).toContainText("La Escala del Tiempo");
    const marrakechGrandBtn = marrakechCard.getByRole("button", {
      name: /Gran Colección/i,
    });
    await expect(marrakechGrandBtn).toBeEnabled();
    await marrakechGrandBtn.click();
    // 420 + 420 + 395 = 1235 -> -15% = 1050 €
    await expect(marrakechCard).toContainText(/1\.?050/);

    // Cambiar de salón en el mockup del set (Dormitorio -> Galería oscura) y probar Compartir esta pared
    await marrakechCard.getByRole("button", { name: /Dormitorio/i }).click();
    await expect(marrakechCard.locator('img[src*="dormitorio-lino"]')).toBeVisible();
    await marrakechCard.getByRole("button", { name: /Galería oscura/i }).click();
    await expect(marrakechCard.locator('img[src*="galeria-oscura"]')).toBeVisible();

    const [setShareDownload] = await Promise.all([
      page.waitForEvent("download"),
      marrakechCard.getByRole("button", { name: /Compartir esta pared/i }).click(),
    ]);
    expect(setShareDownload.suggestedFilename()).toContain("jaral-marrakech-arquitectura-trio-oscuro");

    const saharaCard = page.locator(
      '[data-curated-set="silencio-del-desierto-trio"]'
    );
    await expect(saharaCard).toBeVisible();
    await expect(saharaCard).toContainText("Caligrafía del Viento");
    await saharaCard
      .getByRole("group", { name: /Seleccionar formato del set/i })
      .getByRole("button", { name: /Estudio/i })
      .click();
    // 145 + 145 + 150 = 440 -> -15% = 374 €
    await expect(saharaCard).toContainText("374");

    await saharaCard
      .getByRole("button", { name: /Añadir set completo \(3 obras\)/i })
      .click();

    // CartDrawer se abre con los 3 ítems y el descuento de Pack Coleccionista (-15 %)
    await expect(page.getByText(/Pack Coleccionista activo/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Pagar|Solicitar/i })).toBeVisible();
    const cartStorage = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("javier_fine_art_cart") || "[]")
    );
    expect(cartStorage).toHaveLength(3);
    expect(cartStorage.map((i: { slug: string }) => i.slug)).toEqual([
      "surcos-del-viento-en-la-arena",
      "curva-y-sombra-en-el-sahara",
      "cruce-de-huellas-en-el-sahara",
    ]);

    // 4. Probador individual en ficha de obra con los 5 salones arquitectónicos + WebPs optimizados 200
    for (const roomSlug of [
      "salon-nordico",
      "salon-mediterraneo",
      "estudio-roble",
      "dormitorio-lino",
      "galeria-oscura",
    ]) {
      const optRes = await request.get(`/_opt/800/images/mockups/${roomSlug}.webp`);
      expect(optRes.status()).toBe(200);
    }

    await page.goto("/portfolio/surcos-del-viento-en-la-arena#adquirir-copia", {
      waitUntil: "domcontentloaded",
    });
    await page.getByRole("button", { name: /Villa terracota/i }).click();
    await expect(page.locator('img[src*="salon-mediterraneo"]')).toBeVisible();
    await page.getByRole("button", { name: /Estudio roble/i }).click();
    await expect(page.locator('img[src*="estudio-roble"]')).toBeVisible();

    const [singleShareDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Compartir esta pared/i }).click(),
    ]);
    expect(singleShareDownload.suggestedFilename()).toContain("jaral-surcos-del-viento-en-la-arena");

    expect(consoleErrors).toEqual([]);
  });

  test("QA real de compra y móvil: cero desbordes, divisas sincronizadas y checkout con espacios", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const failedAssets: string[] = [];

    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("/api/")) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    // 1. Auditoría móvil (390×844): cero scroll horizontal y cero imágenes rotas en rutas clave
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of [
      "/",
      "/en",
      "/prints",
      "/en/prints",
      "/portfolio/mirada-del-lince-boreal",
      "/en/portfolio/mirada-del-lince-boreal",
      "/regalar",
      "/contact",
      "/condiciones",
    ]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(150);
      const layoutAudit = await page.evaluate(() => {
        const overflow =
          document.documentElement.scrollWidth - window.innerWidth;
        const brokenImgs = Array.from(document.querySelectorAll("img"))
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => img.getAttribute("src"));
        return { overflow, brokenImgs };
      });
      expect(layoutAudit.overflow, `Horizontal overflow on ${route}`).toBeLessThanOrEqual(1);
      expect(layoutAudit.brokenImgs, `Broken images on ${route}`).toEqual([]);
    }

    // 2. Escritorio (1440×900): cambio de divisa USD -> GBP sincronizado en tarjetas, modal y cesta + email con espacio final
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en/prints", { waitUntil: "domcontentloaded" });

    const currencyBtn = page.getByRole("button", { name: /Switch currency/i });
    await expect(currencyBtn).toBeVisible();
    await currencyBtn.click(); // usd -> gbp
    await expect(currencyBtn).toContainText("GBP");

    const firstCollectBtn = page
      .locator("#catalogo-fine-art")
      .getByRole("button", { name: /Collect/i })
      .first();
    await expect(firstCollectBtn).toContainText("£");
    await firstCollectBtn.click();

    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible();
    await expect(modal).toContainText("£");
    await modal.getByRole("button", { name: /Increase quantity/i }).click();
    await expect(modal).toContainText("2");
    await modal.getByRole("button", { name: /\+ Add to bag/i }).click();

    await expect(page.getByText(/Collector Bag/i)).toBeVisible();
    await page.getByRole("button", { name: /Request Print Order|Secure Checkout/i }).click();

    // Si abre CheckoutModal en modo reserva local, validar email con espacio final (autofill móvil).
    // Dejamos pasar POST /api/checkout al servidor real para verificar validación/divisa/Bundle,
    // y verificamos el payload saneado en /api/order sin depender de formsubmit.co en E2E.
    let capturedOrderEmail = "";
    await page.route("**/api/order", async (route) => {
      const payload = route.request().postDataJSON() as {
        customer?: { email?: string };
        orderId?: string;
        subtotal?: number;
      };
      capturedOrderEmail = payload?.customer?.email ?? "";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          provider: "e2e-mock",
          orderId: payload?.orderId ?? "JE-E2E",
          subtotal: payload?.subtotal ?? 0,
        }),
      });
    });

    const checkoutTitle = page.locator("#checkout-title");
    await expect(checkoutTitle).toBeVisible();
    await expect(page.getByText(/Billed natively in GBP/i)).toBeVisible();
    await page.locator("#checkout-nombre").fill("QA Collector");
    await page.locator("#checkout-email").fill("qa-buyer@example.com ");
    await page.locator("#checkout-pais").fill("United Kingdom");
    await page.locator("#checkout-dir").fill("350 5th Ave");
    await page.locator("#checkout-ciudad").fill("London");
    await page.locator("#checkout-cp").fill("SW1A 1AA");
    await page.locator("#checkout-privacidad").check();
    await page.getByRole("button", { name: /Confirm Order|Pay £/i }).click();

    await expect(page.getByText(/Order registered/i)).toBeVisible();
    expect(capturedOrderEmail).toBe("qa-buyer@example.com");

    expect(failedAssets).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
