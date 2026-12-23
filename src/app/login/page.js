"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { getDashboardPath, useAuth } from "@/context/AuthContext";
import { sanitizeNextPath } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const HOSPITALITY_HIGHLIGHTS = [
  "Fixed per-person pricing with zero phone-call haggling",
  "Immutable menu snapshots locked at booking creation",
  "Pay securely via SSLCommerz only after event completion",
];

function AuthSkeleton() {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
      <Skeleton className="hidden h-[520px] rounded-2xl lg:col-span-6 lg:block" />
      <div className="mx-auto w-full max-w-md space-y-5 lg:col-span-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, isAuthenticated, login, loginWithGoogle } =
    useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const [error, setError] = useState("");

  const nextPath = sanitizeNextPath(searchParams.get("next"));

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      router.replace(nextPath || getDashboardPath(user.role));
    }
  }, [authLoading, isAuthenticated, user, nextPath, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${loggedInUser?.name || "Guest"}!`);
      router.replace(nextPath || getDashboardPath(loggedInUser?.role));
    } catch (err) {
      const message = err?.message || "Invalid email or password.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setGooglePending(true);
    try {
      await loginWithGoogle(nextPath || "/");
    } catch (err) {
      const message = err?.message || "Google sign-in failed.";
      setError(message);
      toast.error(message);
      setGooglePending(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-lg lg:grid-cols-12">
        <div className="hidden flex-col justify-between bg-forest p-10 text-forest-foreground lg:col-span-6 lg:flex">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg border border-gold/40 bg-forest-foreground/10 text-gold">
                <UtensilsCrossed className="size-4" />
              </span>
              <span className="font-heading text-xl font-semibold tracking-tight">
                DineDeck
              </span>
            </div>

            <div className="space-y-3 pt-4">
              <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                Dhaka Event Hospitality
              </p>
              <h2 className="font-heading text-3xl font-semibold leading-tight text-forest-foreground">
                Curated Banquets, Settled Only After Service.
              </h2>
              <p className="text-sm leading-relaxed text-forest-foreground/80">
                Sign in to track your 4-stage catering execution, review locked
                tasting menus, and complete verified post-event settlements.
              </p>
            </div>
          </div>

          <div className="space-y-4 border-t border-forest-foreground/15 pt-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              <ShieldCheck className="size-4" />
              Pay-After-Completion Promise
            </div>
            <ul className="space-y-2.5 text-sm text-forest-foreground/85">
              {HOSPITALITY_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
          <div className="mx-auto w-full max-w-md space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                Account Access
              </p>
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                Welcome Back
              </h1>
              <p className="text-sm text-muted-foreground">
                Sign in to manage your catering bookings and event menus.
              </p>
            </div>

            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email Address</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={submitting || googlePending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={submitting || googlePending}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={submitting || googlePending}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="terracotta"
                size="lg"
                className="w-full"
                disabled={submitting || googlePending}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <div className="relative flex items-center py-1">
              <Separator className="flex-1" />
              <span className="px-3 text-xs uppercase tracking-wider text-muted-foreground">
                or
              </span>
              <Separator className="flex-1" />
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={handleGoogleSignIn}
              disabled={submitting || googlePending}
            >
              {googlePending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
              )}
              {googlePending ? "Redirecting..." : "Continue with Google"}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              New to DineDeck?{" "}
              <Link
                href={
                  nextPath
                    ? `/register?next=${encodeURIComponent(nextPath)}`
                    : "/register"
                }
                className="font-medium text-forest underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}
