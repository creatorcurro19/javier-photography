import { ServiciosView, getServiciosMetadata } from "@/lib/views/servicios";

export const metadata = getServiciosMetadata("es");

export default function ServiciosPage() {
  return <ServiciosView lang="es" />;
}
