"use client";

import { catchError, type ErrorInfo } from "next/error";
import { Button } from "@/components/ui/button";

interface FallbackProps {
  /** What could not be loaded. Without it, the section is left out. */
  message?: string;
}

function Fallback({ message }: FallbackProps, { retry }: ErrorInfo) {
  if (!message) return null;
  return (
    <div role="status" className="bg-card flex flex-wrap items-center gap-4 rounded-xl border p-5">
      <p>{message}</p>
      <Button variant="outline" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}

/** Keeps a problem in one part of a page from taking the rest of the page with it. */
export default catchError(Fallback);
