import { LicensingView, getLicensingMetadata } from "@/lib/views/licensing";

export const metadata = getLicensingMetadata("en");

export default function EnLicensingPage() {
  return <LicensingView lang="en" />;
}
