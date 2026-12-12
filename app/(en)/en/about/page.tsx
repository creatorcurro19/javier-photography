import { AboutView, getAboutMetadata } from "@/lib/views/info";

export const metadata = getAboutMetadata("en");

export default function EnAboutPage() {
  return <AboutView lang="en" />;
}
