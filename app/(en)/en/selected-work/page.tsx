import { SelectedWorkView, getSelectedWorkMetadata } from "@/lib/views/portfolio";

export const metadata = getSelectedWorkMetadata("en");

export default function EnSelectedWorkPage() {
  return <SelectedWorkView lang="en" />;
}
