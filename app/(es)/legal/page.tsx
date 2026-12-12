import { LegalView, getLegalMetadata } from "@/lib/views/legal";

export const metadata = getLegalMetadata("es");

export default function LegalPage() {
  return <LegalView />;
}
