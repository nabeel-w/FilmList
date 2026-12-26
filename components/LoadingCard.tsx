export default function LoadingCard() {
  return (
    <div className="overflow-hidden rounded-lg shadow-lg">
      <div className="aspect-[2/3] animate-pulse bg-gray-300" />
      <div className="space-y-2 p-3">
        <div className="h-5 animate-pulse rounded bg-gray-300" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-gray-300" />
      </div>
    </div>
  );
}
