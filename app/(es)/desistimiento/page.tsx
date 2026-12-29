import { DesistimientoView, getDesistimientoMetadata } from "@/lib/views/legal";

export const metadata = getDesistimientoMetadata("es");

export default function DesistimientoPage() {
  return <DesistimientoView lang="es" />;
}
