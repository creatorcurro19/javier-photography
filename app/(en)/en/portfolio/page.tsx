import { PortfolioView, getPortfolioMetadata } from "@/lib/views/portfolio";

export const metadata = getPortfolioMetadata("en");

export default function EnPortfolioPage() {
  return <PortfolioView lang="en" />;
}
