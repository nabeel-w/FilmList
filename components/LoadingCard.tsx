function LoadingCard() {
  return (
    <div className="w-96 overflow-hidden rounded shadow-lg sm:w-64">
      <div className="h-96 w-full animate-pulse bg-gray-300"></div>
      <div className="py-4 pe-6 ps-3">
        <div className="mb-2 h-6 animate-pulse rounded bg-gray-300 text-xl font-bold"></div>
        <p className="ms-1 h-4 animate-pulse rounded bg-gray-300 text-sm font-semibold text-gray-500"></p>
      </div>
    </div>
  );
}

export default LoadingCard;
