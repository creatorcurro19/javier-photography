import { PortfolioView, getPortfolioMetadata } from "@/lib/views/portfolio";

export const metadata = getPortfolioMetadata("es");

export default function PortfolioPage() {
  return <PortfolioView lang="es" />;
}
