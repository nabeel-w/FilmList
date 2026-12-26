import { Suspense } from "react";
import SectionBoundary from "@/components/SectionBoundary";
import NavBadge from "./NavBadge";
import NavLinks from "./NavLinks";

export default function MainNav({ placement }: { placement: "tabs" | "header" }) {
  return (
    <Suspense fallback={placement === "tabs" && <div className="h-16" />}>
      <NavLinks
        placement={placement}
        badges={{
          "/lists": (
            <SectionBoundary>
              <Suspense>
                <NavBadge name="lists" />
              </Suspense>
            </SectionBoundary>
          ),
          "/friends": (
            <SectionBoundary>
              <Suspense>
                <NavBadge name="friends" />
              </Suspense>
            </SectionBoundary>
          ),
        }}
      />
    </Suspense>
  );
}
