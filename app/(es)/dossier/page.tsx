import { DossierView, getDossierMetadata } from "@/lib/views/info";

export const metadata = getDossierMetadata("es");

export default function DossierPage() {
  return <DossierView />;
}
