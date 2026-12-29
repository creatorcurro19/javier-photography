import { DesistimientoView, getDesistimientoMetadata } from "@/lib/views/legal";

export const metadata = getDesistimientoMetadata("en");

export default function EnDesistimientoPage() {
  return <DesistimientoView lang="en" />;
}
