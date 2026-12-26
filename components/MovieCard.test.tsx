// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { MovieSummary } from "@/types/tmdb";
import MovieCard from "./MovieCard";

const movie: MovieSummary = {
  id: 42,
  title: "Test Film",
  overview: "An overview",
  poster_path: "/poster.jpg",
  release_date: "2024-03-27",
  vote_average: 8,
  genre_ids: [18],
};

describe("MovieCard", () => {
  it("links to the movie and shows its details", () => {
    render(<MovieCard movie={movie} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/movies?id=42");
    expect(screen.getByAltText("Test Film poster")).toBeInTheDocument();
    expect(screen.getByText("2024")).toBeInTheDocument();
    expect(screen.getByText("4.0")).toBeInTheDocument();
    expect(screen.getByText("Drama")).toBeInTheDocument();
  });

  it("renders without a poster or release date", () => {
    render(<MovieCard movie={{ ...movie, poster_path: null, release_date: undefined }} />);
    expect(screen.getByText("No poster")).toBeInTheDocument();
  });

  it("marks a watchlist movie as watched once the server accepts it", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ message: "ok" })),
    );
    render(<MovieCard movie={movie} inWatchlist />);
    await userEvent.click(screen.getByRole("button", { name: "Mark as watched" }));
    expect(await screen.findByRole("button", { name: "Watched" })).toBeInTheDocument();
  });

  it("stays unwatched when the server refuses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 401 })),
    );
    render(<MovieCard movie={movie} inWatchlist />);
    await userEvent.click(screen.getByRole("button", { name: "Mark as watched" }));
    expect(screen.getByRole("button", { name: "Mark as watched" })).toBeInTheDocument();
  });
});
