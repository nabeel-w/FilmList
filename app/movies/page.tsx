import { notFound } from "next/navigation";
import MovieDetailsView from "@/components/MovieDetailsView";

interface MoviePageProps {
  searchParams: { id?: string | string[] };
}

export default function MoviePage({ searchParams }: MoviePageProps) {
  const { id } = searchParams;
  if (typeof id !== "string" || !/^\d+$/.test(id)) notFound();
  return <MovieDetailsView key={id} movieId={id} />;
}
