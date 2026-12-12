import { ProjectsView, getProjectsMetadata } from "@/lib/views/projects";

export const metadata = getProjectsMetadata("en");

export default function EnProjectsPage() {
  return <ProjectsView lang="en" />;
}
