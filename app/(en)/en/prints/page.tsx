import { PrintsView, getPrintsMetadata } from "@/lib/views/prints";

export const metadata = getPrintsMetadata("en");

export default function EnPrintsPage() {
  return <PrintsView lang="en" />;
}
