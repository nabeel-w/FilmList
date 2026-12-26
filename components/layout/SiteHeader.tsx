import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/profile/queries";
import AccountMenu from "./AccountMenu";
import Logo from "./Logo";
import NavLinks from "./NavLinks";
import RequestCount from "./RequestCount";
import SignInLink from "./SignInLink";

async function Account() {
  const viewer = await getViewer();
  if (!viewer) return <SignInLink />;
  const { name, username, picture, friend, cover } = viewer;
  return <AccountMenu {...{ name, username, picture, friend, cover }} />;
}

export default function SiteHeader() {
  return (
    <header className="bg-background/85 sticky top-0 z-30 border-b pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden md:block">
          <Suspense>
            <NavLinks
              placement="header"
              requests={
                <Suspense>
                  <RequestCount />
                </Suspense>
              }
            />
          </Suspense>
        </nav>
        <div className="ml-auto">
          <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
            <Account />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
