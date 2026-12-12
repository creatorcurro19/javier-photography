import { SelectedWorkView, getSelectedWorkMetadata } from "@/lib/views/portfolio";

export const metadata = getSelectedWorkMetadata("es");

export default function SelectedWorkPage() {
  return <SelectedWorkView lang="es" />;
}
