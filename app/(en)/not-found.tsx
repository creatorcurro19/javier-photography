import NotFoundContent from "@/components/layout/NotFoundContent";
import { getAllPhotos, getAllProjects } from "@/lib/photos";

export default function EnNotFound() {
  return (
    <NotFoundContent
      totalWorks={getAllPhotos().length}
      totalSeries={getAllProjects().length}
    />
  );
}
