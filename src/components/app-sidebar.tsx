"use client";

import {
  ChevronsUpDown,
  Compass,
  GitCompareArrows,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  School,
  Sparkles,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  ACCOUNT_PRIMARY_NAV,
  ACCOUNT_SECONDARY_NAV,
  type AccountNavId,
  type AccountNavItem,
  isAccountNavActive,
} from "@/lib/account-nav";
import { authClient } from "@/lib/auth/client";
import {
  type AppUser,
  getUserDisplayName,
  splitUserName,
} from "@/lib/auth/types";
import { getInitials } from "@/lib/utils";

const NAV_ICONS: Record<AccountNavId, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  universities: School,
  compare: GitCompareArrows,
  suggestions: Sparkles,
  leaderboard: Trophy,
  directory: Compass,
};

function SidebarNavItems({
  items,
  pathname,
}: {
  items: ReadonlyArray<AccountNavItem>;
  pathname: string | null;
}) {
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      {items.map((item) => {
        const Icon = NAV_ICONS[item.id];
        const active = isAccountNavActive(item, pathname);

        return (
          <SidebarMenuItem key={item.id}>
            <SidebarMenuButton
              render={<Link href={item.href} />}
              isActive={active}
              tooltip={item.label}
              aria-current={active ? "page" : undefined}
              onClick={() => setOpenMobile(false)}
            >
              <Icon aria-hidden="true" />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function ActiveSidebarNavItems({
  items,
}: {
  items: ReadonlyArray<AccountNavItem>;
}) {
  const pathname = usePathname();
  return <SidebarNavItems items={items} pathname={pathname} />;
}

export function AppSidebar({ user }: { user: AppUser | null }) {
  const router = useRouter();
  const { isMobile, setOpenMobile } = useSidebar();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { firstName, lastName } = splitUserName(user?.name);
  const initials = getInitials(firstName, lastName, user?.email ?? undefined);
  const fullName = getUserDisplayName(user);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setOpenMobile(false);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/account/dashboard" />}
              tooltip="Loop"
              onClick={() => setOpenMobile(false)}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-2xs">
                <GraduationCap className="size-4" aria-hidden="true" />
              </div>
              <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span
                  translate="no"
                  className="truncate text-sm font-bold tracking-tight"
                >
                  Loop
                </span>
                <span className="truncate text-[11px] font-normal text-muted-foreground">
                  Campus Pulse
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <Suspense
              fallback={
                <SidebarNavItems items={ACCOUNT_PRIMARY_NAV} pathname={null} />
              }
            >
              <ActiveSidebarNavItems items={ACCOUNT_PRIMARY_NAV} />
            </Suspense>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Public</SidebarGroupLabel>
          <SidebarGroupContent>
            <Suspense
              fallback={
                <SidebarNavItems
                  items={ACCOUNT_SECONDARY_NAV}
                  pathname={null}
                />
              }
            >
              <ActiveSidebarNavItems items={ACCOUNT_SECONDARY_NAV} />
            </Suspense>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    aria-label="Open account menu"
                    tooltip={fullName || "Account"}
                    className="data-[popup-open]:bg-sidebar-accent data-[popup-open]:text-sidebar-accent-foreground"
                  />
                }
              >
                <Avatar className="size-8 shrink-0 rounded-lg ring-1 ring-sidebar-border">
                  <AvatarImage
                    src={user?.image ?? undefined}
                    alt={firstName ? `${firstName}'s avatar` : "User avatar"}
                    referrerPolicy="no-referrer"
                  />
                  <AvatarFallback className="rounded-lg text-xs font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-medium">
                    {fullName || "Student"}
                  </span>
                  {user?.email && (
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  )}
                </div>
                <ChevronsUpDown
                  className="ml-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
                  aria-hidden="true"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={8}
                className="w-60"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex min-w-0 flex-col gap-0.5 font-normal">
                    <span
                      title={fullName || "Student"}
                      className="truncate text-sm font-medium text-foreground"
                    >
                      {fullName || "Student"}
                    </span>
                    {user?.email && (
                      <span
                        title={user.email}
                        className="truncate text-xs text-muted-foreground"
                      >
                        {user.email}
                      </span>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href="/account/dashboard" />}>
                    <LayoutDashboard aria-hidden="true" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/account/uni" />}>
                    <School aria-hidden="true" />
                    Universities
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/account/compare" />}>
                    <GitCompareArrows aria-hidden="true" />
                    Compare
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/account/suggest" />}>
                    <Sparkles aria-hidden="true" />
                    Suggestions
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={isSigningOut}
                    onClick={handleSignOut}
                  >
                    <LogOut aria-hidden="true" />
                    {isSigningOut ? "Signing out…" : "Log Out"}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
