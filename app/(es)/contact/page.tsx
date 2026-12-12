import { ContactView, getContactMetadata } from "@/lib/views/info";

export const metadata = getContactMetadata("es");

export default function ContactPage() {
  return <ContactView />;
}
