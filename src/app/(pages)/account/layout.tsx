import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/session";
import { getUserDisplayName } from "@/lib/auth/types";

const accountNavItems = [
  { href: "/account/dashboard", label: "Dashboard" },
  { href: "/account/uni", label: "Universities" },
  { href: "/account/suggest", label: "Suggestions" },
  { href: "/account/leaderboard", label: "Leaderboard" },
];

async function AccountActions() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Button
        variant="outline"
        size="sm"
        render={<Link href="/auth/sign-in">Sign in</Link>}
        nativeButton={false}
      />
    );
  }

  return (
    <>
      <span className="hidden text-sm text-muted-foreground sm:inline">
        Welcome, {getUserDisplayName(user)}
      </span>
      <SignOutButton />
    </>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              href="/account/dashboard"
              translate="no"
              className="text-xl font-bold tracking-tight text-foreground transition-colors hover:text-primary"
            >
              Loop
            </Link>
            <div className="hidden items-center gap-4 md:flex">
              {accountNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Suspense
              fallback={
                <span className="hidden text-sm text-muted-foreground sm:inline">
                  Loading…
                </span>
              }
            >
              <AccountActions />
            </Suspense>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="flex-1">{children}</div>
    </div>
  );
}
