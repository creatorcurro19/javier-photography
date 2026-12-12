import { HomeView, getHomeMetadata } from "@/lib/views/home";

export const metadata = getHomeMetadata("es");

export default function Home() {
  return <HomeView lang="es" />;
}
