import { StoriesView, getStoriesMetadata } from "@/lib/views/cuaderno";

export const metadata = getStoriesMetadata("en");

export default function EnStoriesPage() {
  return <StoriesView lang="en" />;
}
