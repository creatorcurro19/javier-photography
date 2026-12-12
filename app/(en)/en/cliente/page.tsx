import { ClienteView, getClienteMetadata } from "@/lib/views/info";

export const metadata = getClienteMetadata("en");

export default function EnClientePage() {
  return <ClienteView />;
}
