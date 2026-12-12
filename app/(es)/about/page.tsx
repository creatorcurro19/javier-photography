import { AboutView, getAboutMetadata } from "@/lib/views/info";

export const metadata = getAboutMetadata("es");

export default function AboutPage() {
  return <AboutView lang="es" />;
}
