import { LegalView, getLegalMetadata } from "@/lib/views/legal";

export const metadata = getLegalMetadata("en");

export default function EnLegalPage() {
  return <LegalView lang="en" />;
}
