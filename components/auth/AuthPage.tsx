import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { safeReturnPath } from "@/lib/navigation";
import AuthForm from "./AuthForm";
import type { AuthMode } from "./validate";

interface AuthPageProps {
  mode: AuthMode;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function Content({ mode, searchParams }: AuthPageProps) {
  const returnTo = safeReturnPath((await searchParams).next);
  if (await getCurrentUser()) redirect(returnTo);
  const googleEnabled = Boolean(process.env.GOOGLE_ID && process.env.GOOGLE_CLIENT_SECRET);
  return <AuthForm mode={mode} returnTo={returnTo} googleEnabled={googleEnabled} />;
}

export default function AuthPage(props: AuthPageProps) {
  return (
    <>
      <Suspense fallback={<Skeleton className="mx-auto h-112 w-full max-w-md rounded-xl" />}>
        <Content {...props} />
      </Suspense>
      <p className="text-muted-foreground mx-auto mt-5 max-w-md text-center text-sm">
        By continuing, you agree to the{" "}
        <Link className="underline underline-offset-4" href="/terms">
          terms of use
        </Link>
        . The{" "}
        <Link className="underline underline-offset-4" href="/privacy">
          privacy policy
        </Link>{" "}
        explains what we store.
      </p>
    </>
  );
}
