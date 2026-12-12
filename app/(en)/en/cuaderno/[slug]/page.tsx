import type { Metadata } from "next";
import { getAllCuadernoPosts } from "@/data/cuaderno";
import {
  CuadernoPostView,
  getCuadernoPostMetadata,
} from "@/lib/views/cuaderno";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllCuadernoPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return getCuadernoPostMetadata(slug, "en");
}

export default async function EnCuadernoPostPage({ params }: PageProps) {
  const { slug } = await params;
  return <CuadernoPostView slug={slug} lang="en" />;
}
