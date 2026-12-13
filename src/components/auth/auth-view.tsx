"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth/client";
import { type AuthPath, getSafeAuthRedirect } from "@/lib/auth/types";

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      data-icon="inline-start"
    >
      <path
        fill="currentColor"
        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
      />
    </svg>
  );
}

export function AuthView({ path }: { path: AuthPath }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeAuthRedirect(searchParams.get("redirectTo"));
  const initialEmail = searchParams.get("email") ?? "";
  const resetToken = searchParams.get("token") ?? "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [isGooglePending, setIsGooglePending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);

  useEffect(() => {
    if (path === "sign-out") {
      void (async () => {
        await authClient.signOut();
        router.replace("/");
        router.refresh();
      })();
    } else if (path === "callback") {
      router.replace(redirectTo);
      router.refresh();
    }
  }, [path, redirectTo, router]);

  const handleGoogleAuth = async () => {
    setError(null);
    setIsGooglePending(true);
    const { error: authError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirectTo,
    });
    if (authError) {
      setError(authError.message || "Unable to continue with Google.");
      setIsGooglePending(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setNeedsVerification(false);
    setIsPending(true);

    const { error: authError } = await authClient.signIn.email({
      email: email.trim(),
      password,
    });

    setIsPending(false);
    if (authError) {
      if (authError.code === "EMAIL_NOT_VERIFIED" || authError.status === 403) {
        setNeedsVerification(true);
      }
      setError(authError.message || "Invalid email or password.");
      return;
    }

    router.push(redirectTo);
    router.refresh();
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setIsPending(true);

    const { data, error: authError } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
    });

    setIsPending(false);
    if (authError) {
      setError(authError.message || "Unable to create account.");
      return;
    }

    if (data?.token) {
      router.push(redirectTo);
      router.refresh();
      return;
    }

    setMessage("Account created. Verify your email or sign in to continue.");
    router.push(
      `/auth/verify-email?email=${encodeURIComponent(email.trim())}&redirectTo=${encodeURIComponent(redirectTo)}`,
    );
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setIsPending(true);

    const { error: authError } = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    setIsPending(false);
    if (authError) {
      setError(authError.message || "Failed to send password reset email.");
      return;
    }

    setMessage(
      "If an account exists for that email, a password reset link has been sent.",
    );
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!resetToken) {
      setError("Reset token is missing or expired.");
      return;
    }

    setIsPending(true);
    const { error: authError } = await authClient.resetPassword({
      newPassword: password,
      token: resetToken,
    });

    setIsPending(false);
    if (authError) {
      setError(authError.message || "Failed to reset password.");
      return;
    }

    setMessage("Password updated. Redirecting to sign in…");
    router.push("/auth/sign-in");
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setIsPending(true);

    const { error: authError } = await authClient.emailOtp.verifyEmail({
      email: email.trim(),
      otp: otp.trim(),
    });

    setIsPending(false);
    if (authError) {
      setError(authError.message || "Invalid or expired verification code.");
      return;
    }

    router.push(redirectTo);
    router.refresh();
  };

  const handleResendOtp = async () => {
    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }
    setError(null);
    setMessage(null);
    setIsPending(true);

    const { error: authError } = await authClient.emailOtp.sendVerificationOtp({
      email: email.trim(),
      type: "email-verification",
    });

    setIsPending(false);
    if (authError) {
      setError(authError.message || "Could not send verification code.");
      return;
    }

    setMessage("A 6-digit verification code has been sent to your email.");
  };

  if (path === "sign-out" || path === "callback") {
    return (
      <Card className="w-full max-w-md border-border/80 shadow-sm">
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <Spinner className="size-5" />
          <p className="text-sm text-muted-foreground">
            {path === "sign-out" ? "Signing you out…" : "Completing sign-in…"}
          </p>
        </CardContent>
      </Card>
    );
  }

  const busy = isPending || isGooglePending;

  return (
    <Card className="w-full max-w-md border-border/80 shadow-sm">
      <CardHeader className="gap-1.5">
        <CardTitle className="text-balance text-2xl font-bold tracking-tight">
          {path === "sign-in" && "Welcome back"}
          {path === "sign-up" && "Create your account"}
          {path === "forgot-password" && "Reset your password"}
          {path === "reset-password" && "Choose a new password"}
          {path === "verify-email" && "Verify your email"}
        </CardTitle>
        <CardDescription className="text-pretty">
          {path === "sign-in" &&
            "Sign in with Neon Auth to review campuses and join discussions."}
          {path === "sign-up" &&
            "Join verified students sharing real insights across universities."}
          {path === "forgot-password" &&
            "Enter your email and we will send you a reset link."}
          {path === "reset-password" &&
            "Enter a strong new password for your Loop account."}
          {path === "verify-email" &&
            "Enter the verification code sent to your inbox."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {error && (
          <Alert variant="destructive" aria-live="polite">
            <AlertCircle aria-hidden="true" />
            <AlertDescription className="flex flex-col gap-2">
              <span>{error}</span>
              {needsVerification && email.trim() && (
                <Link
                  href={`/auth/verify-email?email=${encodeURIComponent(email.trim())}&redirectTo=${encodeURIComponent(redirectTo)}`}
                  className="font-medium underline underline-offset-4"
                >
                  Verify your email with a code
                </Link>
              )}
            </AlertDescription>
          </Alert>
        )}

        {message && (
          <Alert aria-live="polite">
            <CheckCircle2 className="text-success" aria-hidden="true" />
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        {(path === "sign-in" || path === "sign-up") && (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={handleGoogleAuth}
              className="w-full"
            >
              {isGooglePending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </Button>

            <div className="relative flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                or
              </span>
              <Separator className="flex-1" />
            </div>
          </>
        )}

        {path === "sign-in" && (
          <form onSubmit={handleSignIn} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="signin-email">Email</FieldLabel>
                <Input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="signin-password">Password</FieldLabel>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="signin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
            </FieldGroup>
            <Button type="submit" disabled={busy} className="w-full">
              {isPending && <Spinner data-icon="inline-start" />}
              {isPending ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        )}

        {path === "sign-up" && (
          <form onSubmit={handleSignUp} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="signup-name">Full Name</FieldLabel>
                <Input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="signup-password">Password</FieldLabel>
                <Input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
            </FieldGroup>
            <Button type="submit" disabled={busy} className="w-full">
              {isPending && <Spinner data-icon="inline-start" />}
              {isPending ? "Creating account…" : "Create account"}
            </Button>
          </form>
        )}

        {path === "forgot-password" && (
          <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="forgot-email">Email</FieldLabel>
                <Input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
            </FieldGroup>
            <Button type="submit" disabled={busy} className="w-full">
              {isPending && <Spinner data-icon="inline-start" />}
              {isPending ? "Sending link…" : "Send reset link"}
            </Button>
          </form>
        )}

        {path === "reset-password" && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="reset-password">New Password</FieldLabel>
                <Input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
            </FieldGroup>
            <Button type="submit" disabled={busy} className="w-full">
              {isPending && <Spinner data-icon="inline-start" />}
              {isPending ? "Updating password…" : "Reset password"}
            </Button>
          </form>
        )}

        {path === "verify-email" && (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="verify-email">Email</FieldLabel>
                <Input
                  id="verify-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="verify-otp">Verification Code</FieldLabel>
                <Input
                  id="verify-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  disabled={busy}
                  required
                />
              </Field>
            </FieldGroup>
            <div className="flex flex-col gap-2">
              <Button type="submit" disabled={busy} className="w-full">
                {isPending && <Spinner data-icon="inline-start" />}
                {isPending ? "Verifying…" : "Verify email"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={handleResendOtp}
                className="w-full"
              >
                Send verification code
              </Button>
            </div>
          </form>
        )}
      </CardContent>

      <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">
        {path === "sign-in" && (
          <span>
            New to Loop?{" "}
            <Link
              href={`/auth/sign-up?redirectTo=${encodeURIComponent(redirectTo)}`}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </span>
        )}
        {path === "sign-up" && (
          <span>
            Already have an account?{" "}
            <Link
              href={`/auth/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </span>
        )}
        {(path === "forgot-password" ||
          path === "reset-password" ||
          path === "verify-email") && (
          <Link
            href="/auth/sign-in"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Back to sign in
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
