import { ClienteView, getClienteMetadata } from "@/lib/views/info";

export const metadata = getClienteMetadata("es");

export default function ClientePage() {
  return <ClienteView />;
}
