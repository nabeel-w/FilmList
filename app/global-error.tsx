"use client";

import "@/styles/globals.css";
import ErrorPage from "./error";

/** Replaces the whole page when even the header cannot be shown. */
export default function GlobalError(props: { error: Error; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col justify-center px-4">
        <title>Something went wrong | FilmList</title>
        <main>
          <ErrorPage {...props} />
        </main>
      </body>
    </html>
  );
}
