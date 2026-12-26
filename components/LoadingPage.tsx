export default function Loading() {
  return (
    <div className="sm:flex-cols-2 grid w-full grid-cols-1 gap-5 rounded-md bg-white p-8 sm:flex">
      <div className="w-[90%] sm:w-[50%]">
        <div
          className="mb-3 w-full animate-pulse rounded bg-gray-300"
          style={{ height: "24rem" }}
        ></div>
        <div className="flex flex-col gap-2">
          {/* Skeleton for streaming provider logos */}
          <div className="outline_btn p-2">
            <div className="me-2 h-8 w-8 animate-pulse rounded-2xl bg-gray-300"></div>
            <span className="h-6 w-[80%] animate-pulse rounded bg-gray-300 font-satoshi font-medium"></span>
          </div>
          {/* End of streaming provider skeleton */}
        </div>
      </div>
      <div className="block h-96 w-[90%] rounded-lg border border-gray-200 bg-gray-100 p-6 shadow sm:w-full">
        <div className="mb-5 flex flex-wrap items-center gap-3 sm:flex">
          {/* Skeleton for movie title and genres */}
          <div className="h-6 w-full animate-pulse rounded-md bg-gray-300 sm:h-8 sm:w-[30%]"></div>
          <div className="h-4 w-[30%] animate-pulse rounded-md bg-gray-300 sm:h-6 sm:w-[20%]"></div>
          <div className="h-4 w-[30%] animate-pulse rounded-md bg-gray-300 sm:h-6 sm:w-[15%]"></div>
          {/* End of title and genres skeleton */}
        </div>
        <div className="mb-3 flex flex-row items-center gap-2 sm:mb-8 sm:flex">
          <p className="mt-1 h-4 w-[30%] max-w-2xl animate-pulse rounded bg-gray-300 text-sm font-light text-gray-500 sm:w-[15%] sm:text-xl"></p>
          <p className="ms-1 h-4 w-[10%] animate-pulse rounded bg-gray-300 text-sm font-semibold text-gray-500 sm:w-[5%]"></p>
        </div>
        <p className="mx-1 mb-4 h-4 w-[25%] animate-pulse rounded bg-gray-300 text-base font-semibold text-gray-400"></p>
        <p className="h-[40%] animate-pulse rounded bg-gray-300 font-satoshi text-lg text-gray-600"></p>
      </div>
    </div>
  );
}
