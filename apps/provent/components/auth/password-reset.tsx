"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";

function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20 p-4">
      <Card className="w-full max-w-md shadow-soft">
        {children}
      </Card>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/request-password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          redirectTo: `${window.location.origin}/auth/reset-password`,
        }),
      });

      if (!response.ok) {
        throw new Error("Password reset is temporarily unavailable");
      }
      setSent(true);
    } catch {
      setError("Password reset is temporarily unavailable. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthCard>
      <CardHeader>
        <CardTitle className="text-2xl">Reset your password</CardTitle>
        <CardDescription>
          Enter your account email. If the account exists, we will send a secure reset link.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sent ? (
          <div className="space-y-5">
            <p className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-foreground">
              If an account exists for that email, a password reset link has been sent.
            </p>
            <Button asChild className="w-full">
              <Link href="/auth/signin">Back to sign in</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email">Email</Label>
              <Input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isLoading}
              />
            </div>
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
            <Button className="w-full" type="submit" disabled={isLoading || !email.trim()}>
              {isLoading && <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />}
              Send reset link
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Remembered your password?{" "}
              <Link href="/auth/signin" className="underline underline-offset-4 hover:text-primary">
                Sign in
              </Link>
            </p>
          </form>
        )}
      </CardContent>
    </AuthCard>
  );
}

function ResetPasswordFormInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const tokenError = searchParams.get("error");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    tokenError ? "This reset link is invalid or expired. Request a new one." : null,
  );

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError("This reset link is invalid or expired. Request a new one.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });

      if (!response.ok) {
        throw new Error("Password reset failed");
      }
      setSuccess(true);
    } catch {
      setError("This reset link is invalid or expired. Request a new one.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthCard>
      <CardHeader>
        <CardTitle className="text-2xl">Choose a new password</CardTitle>
        <CardDescription>
          Use a unique password with at least 8 characters.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {success ? (
          <div className="space-y-5">
            <p className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-foreground">
              Your password has been reset. You can now sign in with the new password.
            </p>
            <Button asChild className="w-full">
              <Link href="/auth/signin">Sign in</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isLoading || !token}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-new-password">Confirm password</Label>
              <Input
                id="confirm-new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={isLoading || !token}
              />
            </div>
            {!token && (
              <p className="text-sm font-medium text-destructive">
                This reset link is invalid or expired. Request a new one.
              </p>
            )}
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
            <Button className="w-full" type="submit" disabled={isLoading || !token}>
              {isLoading && <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />}
              Reset password
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Need a new link?{" "}
              <Link href="/auth/forgot-password" className="underline underline-offset-4 hover:text-primary">
                Request one
              </Link>
            </p>
          </form>
        )}
      </CardContent>
    </AuthCard>
  );
}

export function ResetPasswordForm() {
  return (
    <React.Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Icons.spinner className="h-8 w-8 animate-spin" /></div>}>
      <ResetPasswordFormInner />
    </React.Suspense>
  );
}
