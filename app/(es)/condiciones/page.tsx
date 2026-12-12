import { CondicionesView, getCondicionesMetadata } from "@/lib/views/legal";

export const metadata = getCondicionesMetadata("es");

export default function CondicionesPage() {
  return <CondicionesView lang="es" />;
}
