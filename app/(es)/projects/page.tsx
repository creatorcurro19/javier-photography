import { ProjectsView, getProjectsMetadata } from "@/lib/views/projects";

export const metadata = getProjectsMetadata("es");

export default function ProjectsPage() {
  return <ProjectsView lang="es" />;
}
