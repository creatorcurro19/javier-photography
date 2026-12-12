import { DossierView, getDossierMetadata } from "@/lib/views/info";

export const metadata = getDossierMetadata("en");

export default function EnDossierPage() {
  return <DossierView lang="en" />;
}
