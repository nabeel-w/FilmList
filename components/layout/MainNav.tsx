import { Suspense } from "react";
import NavBadge from "./NavBadge";
import NavLinks from "./NavLinks";

export default function MainNav({ placement }: { placement: "tabs" | "header" }) {
  return (
    <Suspense fallback={placement === "tabs" && <div className="h-16" />}>
      <NavLinks
        placement={placement}
        badges={{
          "/lists": (
            <Suspense>
              <NavBadge name="lists" />
            </Suspense>
          ),
          "/friends": (
            <Suspense>
              <NavBadge name="friends" />
            </Suspense>
          ),
        }}
      />
    </Suspense>
  );
}
