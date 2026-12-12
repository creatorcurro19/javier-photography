import { LicensingView, getLicensingMetadata } from "@/lib/views/licensing";

export const metadata = getLicensingMetadata("es");

export default function LicensingPage() {
  return <LicensingView lang="es" />;
}
