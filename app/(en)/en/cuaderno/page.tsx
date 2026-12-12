import { CuadernoView, getCuadernoMetadata } from "@/lib/views/cuaderno";

export const metadata = getCuadernoMetadata("en");

export default function EnCuadernoPage() {
  return <CuadernoView lang="en" />;
}
