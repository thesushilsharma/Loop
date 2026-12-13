import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuthView } from "@/components/auth/auth-view";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AUTH_PATHS, type AuthPath } from "@/lib/auth/types";

const validAuthPaths = new Set<string>(AUTH_PATHS);

async function AuthPageContent({
  params,
}: {
  params: Promise<{ path: string }>;
}) {
  const { path } = await params;
  if (!validAuthPaths.has(path)) {
    notFound();
  }

  return <AuthView path={path as AuthPath} />;
}

export default function AuthPage({
  params,
}: {
  params: Promise<{ path: string }>;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-12">
      <Link
        href="/"
        translate="no"
        className="text-2xl font-bold tracking-tight text-foreground transition-colors hover:text-primary"
      >
        Loop
      </Link>

      <Suspense
        fallback={
          <Card className="w-full max-w-md">
            <CardContent className="flex flex-col gap-4 py-8">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>
        }
      >
        <AuthPageContent params={params} />
      </Suspense>
    </div>
  );
}
