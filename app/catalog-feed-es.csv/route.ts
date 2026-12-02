import { buildPinterestCatalogCsv } from "@/lib/server/catalog-feed";

export async function GET() {
  const csv = buildPinterestCatalogCsv("es");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="jaral-catalog-es-eur.csv"',
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
