import { buildPinterestCatalogCsv } from "@/lib/server/catalog-feed";

export async function GET() {
  const csv = buildPinterestCatalogCsv("en");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="jaral-catalog-en-usd.csv"',
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
