"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ShareButtonProps {
  path: string;
  title: string;
  label?: string;
  variant?: "default" | "outline";
}

/** Opens the share sheet on phones, and copies the link elsewhere. */
export default function ShareButton(props: ShareButtonProps) {
  const { path, title, label = "Share", variant = "outline" } = props;

  async function share() {
    const url = new URL(path, window.location.origin).href;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    try {
      if (touch && navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied. Send it to a friend!");
    } catch (error) {
      // Closing the share sheet is not a problem.
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Could not share the link");
    }
  }

  return (
    <Button type="button" variant={variant} onClick={share}>
      <Share2 aria-hidden="true" />
      {label}
    </Button>
  );
}
