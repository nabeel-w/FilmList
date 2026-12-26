import { notFound } from "next/navigation";
import MovieDetailsView from "@/components/MovieDetailsView";

interface MoviePageProps {
  searchParams: Promise<{ id?: string | string[] }>;
}

export default async function MoviePage({ searchParams }: MoviePageProps) {
  const { id } = await searchParams;
  if (typeof id !== "string" || !/^\d+$/.test(id)) notFound();
  return <MovieDetailsView key={id} movieId={id} />;
}
