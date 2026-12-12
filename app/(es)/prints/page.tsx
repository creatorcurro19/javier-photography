import { PrintsView, getPrintsMetadata } from "@/lib/views/prints";

export const metadata = getPrintsMetadata("es");

export default function PrintsPage() {
  return <PrintsView lang="es" />;
}
