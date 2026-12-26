import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  const disallowed = [
    "/api/admin/",
    "/api/checkout",
    "/api/gift-card",
    "/api/order",
    "/api/contact",
    "/api/subscribe",
    "/api/client-gallery",
    "/api/fx",
    "/api/webhooks/",
    "/admin",
    "/_next/image",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/en/",
          "/_opt/",
          "/images/",
          "/api/og",
          "/api/pin-image/",
          "/llms.txt",
          "/llms-full.txt",
          "/openai-feed.jsonl",
        ],
        disallow: disallowed,
      },
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "OAI-AdsBot",
          "PerplexityBot",
          "ClaudeBot",
          "Applebot",
        ],
        allow: [
          "/",
          "/en/",
          "/_opt/",
          "/images/",
          "/images/portfolio/",
          "/api/og",
          "/api/pin-image/",
          "/llms.txt",
          "/llms-full.txt",
          "/catalog-feed.xml",
          "/catalog-feed.csv",
          "/catalog-feed-es.csv",
          "/openai-feed.jsonl",
        ],
        disallow: disallowed,
      },
      {
        userAgent: ["Googlebot", "Googlebot-Image", "Pinterestbot", "Bingbot"],
        allow: ["/", "/en/", "/_opt/", "/images/portfolio/", "/api/og", "/api/pin-image/", "/pinterest-rss/"],
        disallow: disallowed,
      },
      {
        userAgent: ["GPTBot", "CCBot", "Google-Extended"],
        disallow: [
          "/images/portfolio/",
          "/_opt/480/images/portfolio/",
          "/_opt/800/images/portfolio/",
          "/_opt/1920/images/portfolio/",
        ],
      },
    ],
    sitemap: [
      `${SITE_URL}/sitemap.xml`,
      `${SITE_URL}/image-sitemap.xml`,
    ],
  };
}
