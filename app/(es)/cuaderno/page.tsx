import { CuadernoView, getCuadernoMetadata } from "@/lib/views/cuaderno";

export const metadata = getCuadernoMetadata("es");

export default function CuadernoPage() {
  return <CuadernoView lang="es" />;
}
