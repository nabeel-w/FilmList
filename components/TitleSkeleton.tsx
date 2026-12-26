export default function TitleSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading title"
      className="grid w-full gap-6 rounded-lg bg-white p-4 shadow sm:grid-cols-[minmax(0,1fr)_2fr] sm:p-8"
    >
      <div className="mx-auto aspect-[2/3] w-2/3 animate-pulse rounded bg-gray-200 sm:w-full" />
      <div className="space-y-4">
        <div className="h-9 w-2/3 animate-pulse rounded bg-gray-200" />
        <div className="h-5 w-1/2 animate-pulse rounded bg-gray-200" />
        <div className="h-32 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  );
}
