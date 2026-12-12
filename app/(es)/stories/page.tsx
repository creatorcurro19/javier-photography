import { StoriesView, getStoriesMetadata } from "@/lib/views/cuaderno";

export const metadata = getStoriesMetadata("es");

export default function StoriesPage() {
  return <StoriesView />;
}
