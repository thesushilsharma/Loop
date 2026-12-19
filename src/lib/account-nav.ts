export type AccountNavId =
  | "dashboard"
  | "universities"
  | "compare"
  | "suggestions"
  | "leaderboard"
  | "directory";

export interface AccountNavItem {
  id: AccountNavId;
  href: string;
  label: string;
  matchPrefix?: boolean;
}

export const ACCOUNT_PRIMARY_NAV: ReadonlyArray<AccountNavItem> = [
  { id: "dashboard", href: "/account/dashboard", label: "Dashboard" },
  {
    id: "universities",
    href: "/account/uni",
    label: "Universities",
    matchPrefix: true,
  },
  { id: "compare", href: "/account/compare", label: "Compare" },
  {
    id: "suggestions",
    href: "/account/suggest",
    label: "Suggestions",
    matchPrefix: true,
  },
  { id: "leaderboard", href: "/account/leaderboard", label: "Leaderboard" },
];

export const ACCOUNT_SECONDARY_NAV: ReadonlyArray<AccountNavItem> = [
  { id: "directory", href: "/", label: "Landing Directory" },
];

export function isAccountNavActive(
  item: AccountNavItem,
  pathname: string | null,
): boolean {
  if (!pathname) return false;
  if (item.href === "/") return pathname === "/";
  if (item.matchPrefix) {
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }
  return pathname === item.href;
}

export function getAccountSectionTitle(pathname: string | null): string {
  if (!pathname) return "Workspace";
  if (pathname === "/account/dashboard") return "Dashboard";
  if (pathname === "/account/uni") return "Universities";
  if (pathname.startsWith("/account/uni/")) return "University Profile";
  if (pathname === "/account/compare") return "Compare Universities";
  if (pathname === "/account/suggest") return "Suggestions";
  if (pathname.startsWith("/account/suggest/")) return "Suggestion Thread";
  if (pathname === "/account/leaderboard") return "Leaderboard";
  return "Workspace";
}
