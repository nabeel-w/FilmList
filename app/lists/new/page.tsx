import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import ListForm from "@/components/lists/ListForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { signInHref } from "@/lib/navigation";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "New list",
  description: "Start a list to share with your friends.",
  path: "/lists/new",
  index: false,
});

async function NewList() {
  if (!(await getCurrentUser())) redirect(signInHref("/lists/new"));
  return <ListForm />;
}

export default function NewListPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Start a list</h1>
      <div className="bg-card rounded-2xl border p-5 sm:p-7">
        <Suspense fallback={<Skeleton className="h-112" />}>
          <NewList />
        </Suspense>
      </div>
    </div>
  );
}
