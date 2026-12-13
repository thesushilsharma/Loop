"use client";

import { LayoutDashboard, LogOut, Menu, School, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import { getInitials } from "@/lib/utils";
import { Logo } from "./logo";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/account/uni", label: "Universities" },
  { href: "/account/suggest", label: "Suggestions" },
];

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
        variant="outline"
        render={<Link href="/auth/sign-in">Sign in</Link>}
        nativeButton={false}
        className={fullWidth ? "w-full" : undefined}
      />
      <Button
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
    <header className="sticky top-0 z-40 border-b bg-background/90 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between pr-[max(1rem,env(safe-area-inset-right,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))]">
        <Logo />

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <div className="flex items-center gap-3">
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
              <nav className="mt-4 flex flex-col gap-3">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                    onClick={() => setIsOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                {isAuthenticated && (
                  <Link
                    href="/account/dashboard"
                    className="rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                    onClick={() => setIsOpen(false)}
                  >
                    Dashboard
                  </Link>
                )}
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
