export interface AppUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export const AUTH_PATHS = [
  "sign-in",
  "sign-up",
  "forgot-password",
  "reset-password",
  "verify-email",
  "sign-out",
  "callback",
] as const;

export type AuthPath = (typeof AUTH_PATHS)[number];

export function splitUserName(name?: string | null): {
  firstName?: string;
  lastName?: string;
} {
  const trimmed = name?.trim();
  if (!trimmed) return {};

  const parts = trimmed.split(/\s+/);
  return {
    firstName: parts[0],
    lastName: parts.length > 1 ? parts.slice(1).join(" ") : undefined,
  };
}

export function getUserDisplayName(user?: AppUser | null): string {
  const name = user?.name?.trim();
  if (name) return name;

  const email = user?.email?.trim();
  if (email) return email;

  return "Student";
}

export function getSafeAuthRedirect(
  rawRedirect: string | null | undefined,
  fallback = "/account/dashboard",
): string {
  if (!rawRedirect) return fallback;
  const trimmed = rawRedirect.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}
