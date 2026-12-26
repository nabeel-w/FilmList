import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import DeleteAccount from "@/components/profile/DeleteAccount";
import PictureForm from "@/components/profile/PictureForm";
import ProfileForm from "@/components/profile/ProfileForm";
import RecommendationsSwitch from "@/components/profile/RecommendationsSwitch";
import VisibilitySwitch from "@/components/profile/VisibilitySwitch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { isConnected } from "@/lib/chatgpt/session";
import { db } from "@/lib/db";
import { signInHref } from "@/lib/navigation";
import { getViewer } from "@/lib/profile/queries";
import { pageMetadata } from "@/lib/seo/metadata";
import { uploadsEnabled } from "@/lib/storage";

export const metadata: Metadata = pageMetadata({
  title: "Settings",
  description: "Your profile, privacy and account.",
  path: "/settings",
  index: false,
});

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="bg-card rounded-2xl border p-5 sm:p-7">
      <h2 className="mb-5 text-2xl font-bold tracking-tight">{heading}</h2>
      {children}
    </section>
  );
}

async function Settings() {
  const viewer = await getViewer();
  if (!viewer) redirect(signInHref("/settings"));
  const passwordAccount = await db().account.findFirst({
    where: { userId: viewer.id, providerId: "credential" },
    select: { id: true },
  });

  return (
    <div className="space-y-5">
      <Section heading="Picture">
        <PictureForm person={viewer} uploadsEnabled={uploadsEnabled()} />
      </Section>
      <Section heading="Profile">
        <ProfileForm person={viewer} />
        {viewer.username && (
          <Button asChild variant="outline" className="mt-4">
            <Link href={`/u/${viewer.username}`}>See your profile</Link>
          </Button>
        )}
      </Section>
      <Section heading="Privacy">
        <VisibilitySwitch isPublic={viewer.watchlistVisibility === "PUBLIC"} />
      </Section>
      {(viewer.recommendations || (await isConnected())) && (
        <Section heading="Suggestions">
          <RecommendationsSwitch enabled={viewer.recommendations} />
        </Section>
      )}
      <Section heading="Account">
        <p className="mb-3">
          Signed in as <span className="font-semibold break-all">{viewer.email}</span>. Only you can
          see this address.
        </p>
        <DeleteAccount hasPassword={Boolean(passwordAccount)} />
      </Section>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Settings</h1>
      <Suspense fallback={<Skeleton className="h-112 rounded-2xl" />}>
        <Settings />
      </Suspense>
    </div>
  );
}
