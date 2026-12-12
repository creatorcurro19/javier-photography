import { ContactView, getContactMetadata } from "@/lib/views/info";

export const metadata = getContactMetadata("en");

export default function EnContactPage() {
  return <ContactView lang="en" />;
}
