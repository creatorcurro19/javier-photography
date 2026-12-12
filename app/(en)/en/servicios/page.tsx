import { ServiciosView, getServiciosMetadata } from "@/lib/views/servicios";

export const metadata = getServiciosMetadata("en");

export default function EnServiciosPage() {
  return <ServiciosView lang="en" />;
}
