"use client";

import {
  LayoutDashboard,
  LogOut,
  Menu,
  School,
  Sparkles,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth/client";
import {
  type AppUser,
  getUserDisplayName,
  splitUserName,
} from "@/lib/auth/types";
import { cn, getInitials } from "@/lib/utils";
import { Logo } from "./logo";

const publicNavItems = [
  { href: "/#universities", label: "Universities" },
  { href: "/#features", label: "Features" },
];

const accountNavItems = [
  { href: "/account/dashboard", label: "Dashboard" },
  { href: "/account/uni", label: "Universities" },
  { href: "/account/compare", label: "Compare" },
  { href: "/account/suggest", label: "Suggestions" },
  { href: "/account/leaderboard", label: "Leaderboard" },
];

type NavItem = { href: string; label: string };

function isNavItemActive(href: string, pathname: string | null): boolean {
  if (!pathname || href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function HeaderNavLinksList({
  items,
  pathname,
  variant,
  onNavigate,
}: {
  items: ReadonlyArray<NavItem>;
  pathname: string | null;
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  return (
    <>
      {items.map((item) => {
        const isActive = isNavItemActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              variant === "desktop"
                ? "rounded-lg px-3 py-1.5 text-sm font-medium tracking-[-0.005em] transition-[color,background-color,transform] duration-150 ease-out outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97]"
                : "rounded-lg px-3 py-2 text-sm font-medium transition-[color,background-color,transform] duration-150 ease-out active:scale-[0.98]",
              isActive
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent/60 hover:text-accent-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function ActiveHeaderNavLinks({
  items,
  variant,
  onNavigate,
}: {
  items: ReadonlyArray<NavItem>;
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <HeaderNavLinksList
      items={items}
      pathname={pathname}
      variant={variant}
      onNavigate={onNavigate}
    />
  );
}

const Header = ({
  isAuthenticated,
  user,
}: {
  isAuthenticated: boolean;
  user: AppUser | null;
}) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const navItems = isAuthenticated ? accountNavItems : publicNavItems;

  const { firstName, lastName } = splitUserName(user?.name);
  const initials = getInitials(firstName, lastName, user?.email ?? undefined);
  const fullName = getUserDisplayName(user);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setIsOpen(false);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const UserAvatar = () => (
    <Avatar className="size-8">
      <AvatarImage
        src={user?.image ?? undefined}
        alt={firstName ? `${firstName}'s avatar` : "User avatar"}
        referrerPolicy="no-referrer"
      />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );

  const AuthButtons = ({ fullWidth = false }: { fullWidth?: boolean }) => (
    <>
      <Button
        variant={fullWidth ? "outline" : "ghost"}
        size={fullWidth ? "default" : "sm"}
        render={<Link href="/auth/sign-in">Sign in</Link>}
        nativeButton={false}
        className={
          fullWidth ? "w-full" : "text-muted-foreground hover:text-foreground"
        }
      />
      <Button
        size={fullWidth ? "default" : "sm"}
        render={<Link href="/auth/sign-up">Join Community</Link>}
        nativeButton={false}
        className={fullWidth ? "w-full" : undefined}
      />
    </>
  );

  const UserMenu = () => (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="Open user menu"
          />
        }
      >
        <UserAvatar />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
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
          <DropdownMenuItem render={<Link href="/account/suggest" />}>
            <Sparkles aria-hidden="true" />
            Suggestions
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/account/leaderboard" />}>
            <Trophy aria-hidden="true" />
            Leaderboard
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
  );

  return (
    <header
      data-slot="site-header"
      className="sticky top-0 z-40 border-b border-border/60 bg-background/72 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl backdrop-saturate-180 supports-[backdrop-filter]:bg-background/68"
    >
      <div className="container mx-auto flex h-16 items-center justify-between pr-[max(1rem,env(safe-area-inset-right,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))]">
        <Logo />

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-3 lg:flex">
          <div className="flex items-center gap-1">
            <Suspense
              fallback={
                <HeaderNavLinksList
                  items={navItems}
                  pathname={null}
                  variant="desktop"
                />
              }
            >
              <ActiveHeaderNavLinks items={navItems} variant="desktop" />
            </Suspense>
          </div>
          <Separator orientation="vertical" className="mx-1 h-4 shrink-0" />
          <div className="flex items-center gap-2">
            {isAuthenticated ? <UserMenu /> : <AuthButtons />}
          </div>
        </nav>

        {/* Tablet and Mobile Navigation */}
        <div className="flex items-center gap-3 lg:hidden">
          {isAuthenticated && <UserMenu />}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Toggle navigation menu"
                />
              }
            >
              <Menu aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 sm:w-80">
              <SheetHeader>
                <SheetTitle translate="no">Loop</SheetTitle>
                <SheetDescription className="sr-only">
                  Primary navigation and account actions
                </SheetDescription>
              </SheetHeader>
              <nav
                aria-label="Mobile navigation"
                className="mt-4 flex flex-col gap-1.5"
              >
                <Suspense
                  fallback={
                    <HeaderNavLinksList
                      items={navItems}
                      pathname={null}
                      variant="mobile"
                    />
                  }
                >
                  <ActiveHeaderNavLinks
                    items={navItems}
                    variant="mobile"
                    onNavigate={() => setIsOpen(false)}
                  />
                </Suspense>
                <Separator className="my-2" />
                <div className="flex flex-col gap-3">
                  {isAuthenticated ? (
                    <>
                      <div className="flex items-center gap-3 px-1">
                        <UserAvatar />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span
                            title={fullName || "Student"}
                            className="truncate text-sm font-medium"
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
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isSigningOut}
                        onClick={handleSignOut}
                        className="w-full"
                      >
                        {isSigningOut ? "Signing out…" : "Log Out"}
                      </Button>
                    </>
                  ) : (
                    <AuthButtons fullWidth />
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
