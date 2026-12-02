import type { Metadata } from "next";
import LinksHubContent from "@/components/links/LinksHubContent";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  lang: "en",
  title: "Official Links | JARAL",
  description:
    "Direct links to JARAL signed limited-edition Fine Art prints, historic rally motorsport series, 600mm wildlife, and volcanic landscape collections.",
  path: "/links",
  robots: { index: false, follow: true },
});

export default function EnLinksPage() {
  return <LinksHubContent />;
}
