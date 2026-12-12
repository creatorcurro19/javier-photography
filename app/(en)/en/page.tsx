import { HomeView, getHomeMetadata } from "@/lib/views/home";

export const metadata = getHomeMetadata("en");

export default function EnHome() {
  return <HomeView lang="en" />;
}
