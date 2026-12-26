"use client";

import { Toaster as Sonner } from "sonner";

/** Sits above the bottom navigation on phones. */
export function Toaster() {
  return (
    <Sonner
      theme="light"
      position="bottom-center"
      mobileOffset={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
      richColors
    />
  );
}
