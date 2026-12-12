import { CondicionesView, getCondicionesMetadata } from "@/lib/views/legal";

export const metadata = getCondicionesMetadata("en");

export default function EnCondicionesPage() {
  return <CondicionesView lang="en" />;
}
