import { HomeView, getHomeMetadata } from "@/lib/views/home";

export const dynamic = "force-dynamic";
export const metadata = getHomeMetadata("es");

export default function Home() {
  return <HomeView lang="es" />;
}
