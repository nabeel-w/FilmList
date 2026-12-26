import { Skeleton } from "@/components/ui/skeleton";

export default function TitleSkeleton() {
  return (
    <div role="status" aria-label="Loading title" className="space-y-5">
      <Skeleton className="-mx-4 -mt-6 aspect-video rounded-none sm:mx-0 sm:mt-0 sm:aspect-21/9 sm:rounded-xl" />
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-12 w-48 rounded-full" />
      <Skeleton className="h-28" />
    </div>
  );
}
