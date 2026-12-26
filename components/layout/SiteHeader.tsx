import { Suspense } from "react";
import SectionBoundary from "@/components/SectionBoundary";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/profile/queries";
import AccountMenu from "./AccountMenu";
import Logo from "./Logo";
import MainNav from "./MainNav";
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
          <MainNav placement="header" />
        </nav>
        <div className="ml-auto">
          <SectionBoundary>
            <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
              <Account />
            </Suspense>
          </SectionBoundary>
        </div>
      </div>
    </header>
  );
}
