"use client";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <section className="space-y-6 py-16 text-center">
      <h1 className="head_text">Something went wrong</h1>
      <p className="text-lg text-gray-600">This part of FilmList could not be loaded.</p>
      <button type="button" className="black_btn mx-auto" onClick={retry}>
        Try again
      </button>
    </section>
  );
}
