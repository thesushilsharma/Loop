"use client";

import { GitCompareArrows, School } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { getAccountSectionTitle } from "@/lib/account-nav";
import type { AppUser } from "@/lib/auth/types";

function ActiveSectionTitle() {
  const pathname = usePathname();
  return (
    <span className="truncate text-sm font-medium tracking-tight text-foreground">
      {getAccountSectionTitle(pathname)}
    </span>
  );
}

export function AccountShell({
  user,
  children,
}: {
  user: AppUser | null;
  children: ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header
          data-slot="account-topbar"
          className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-background/72 pt-[env(safe-area-inset-top,0px)] pr-[max(1rem,env(safe-area-inset-right,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] backdrop-blur-xl backdrop-saturate-180 supports-[backdrop-filter]:bg-background/68 sm:px-6"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="h-4 shrink-0" />
            <Suspense
              fallback={
                <span className="truncate text-sm font-medium text-muted-foreground">
                  Workspace
                </span>
              }
            >
              <ActiveSectionTitle />
            </Suspense>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/account/compare" />}
              nativeButton={false}
              className="hidden rounded-full sm:inline-flex"
            >
              <GitCompareArrows data-icon="inline-start" aria-hidden="true" />
              Compare
            </Button>
            <Button
              size="sm"
              render={<Link href="/account/uni" />}
              nativeButton={false}
              className="rounded-full"
            >
              <School data-icon="inline-start" aria-hidden="true" />
              Explore
            </Button>
          </div>
        </header>

        <div className="flex-1">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
