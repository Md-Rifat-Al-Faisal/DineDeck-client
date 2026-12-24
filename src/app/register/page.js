"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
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

const PHONE_PATTERN = /^[0-9+\-\s()]{7,25}$/;

const HOSPITALITY_HIGHLIGHTS = [
  "Set per-person prices",
  "Track cooking to serving",
  "Pay only after the event",
];

function isValidOptionalUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function RegisterSkeleton() {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
      <Skeleton className="hidden h-[600px] rounded-2xl lg:col-span-5 lg:block" />
      <div className="mx-auto w-full max-w-md space-y-4 lg:col-span-7">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    </div>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const {
    user,
    loading: authLoading,
    isAuthenticated,
    register,
    loginWithGoogle,
  } = useAuth();

  const nextPath = sanitizeNextPath(searchParams.get("next"));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      router.replace(nextPath || getDashboardPath(user.role));
    }
  }, [authLoading, isAuthenticated, user, nextPath, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedImage = image.trim();

    if (!trimmedName || trimmedName.length > 100) {
      const msg = "Please enter your full name (1–100 characters).";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      const msg = "Please enter a valid phone number (e.g. +880 1711-223344).";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (trimmedImage && !isValidOptionalUrl(trimmedImage)) {
      const msg = "Profile photo URL must start with https:// or http://.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (password.length < 8) {
      const msg = "Password must be at least 8 characters long.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (password !== confirmPassword) {
      const msg = "Passwords do not match.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
        phone: trimmedPhone,
        image: trimmedImage,
      });

      if (!result?.sessionEstablished) {
        toast.success("Account created! Please sign in to continue.");
        router.replace(
          nextPath
            ? `/login?next=${encodeURIComponent(nextPath)}`
            : "/login"
        );
        return;
      }

      toast.success("Account created! Welcome to DineDeck.");
      router.replace(nextPath || getDashboardPath(result.user?.role));
    } catch (err) {
      const msg = err?.message || "Could not create account.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setGooglePending(true);
    try {
      await loginWithGoogle(nextPath || "/dashboard/customer");
    } catch (err) {
      const msg = err?.message || "Google sign-in failed.";
      setError(msg);
      toast.error(msg);
      setGooglePending(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-lg lg:grid-cols-12">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="hidden flex-col justify-between bg-forest p-10 text-forest-foreground lg:col-span-5 lg:flex"
        >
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
                Get Started
              </p>
              <h2 className="font-heading text-3xl font-semibold leading-tight text-forest-foreground">
                Plan your next gathering with clear pricing.
              </h2>
              <p className="text-sm leading-relaxed text-forest-foreground/80">
                Make a free account to browse Dhaka caterers, lock in your
                menu, and pay only after your event is served.
              </p>
            </div>
          </div>

          <div className="space-y-4 border-t border-forest-foreground/15 pt-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              <ShieldCheck className="size-4" />
              Our Promise
            </div>
            <ul className="space-y-2.5 text-sm text-forest-foreground/85">
              {HOSPITALITY_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-2 text-xs text-forest-foreground/70">
              Run a catering kitchen?{" "}
              <Link
                href="/contact?type=partner"
                className="font-medium text-gold underline-offset-4 hover:underline"
              >
                Partner with us
              </Link>
              .
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: 24, y: 10 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.45, delay: shouldReduceMotion ? 0 : 0.08, ease: "easeOut" }}
          className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7"
        >
          <div className="mx-auto w-full max-w-md space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                New Account
              </p>
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                Create your free account
              </h1>
              <p className="text-sm text-muted-foreground">
                Browse menus, reserve for your event, and track every step.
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
                <Label htmlFor="register-name">Full Name</Label>
                <Input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Amina Rahman"
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  disabled={submitting || googlePending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-email">Email Address</Label>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={submitting || googlePending}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="register-phone">
                    Phone{" "}
                    <span className="text-xs text-muted-foreground">
                      (Optional)
                    </span>
                  </Label>
                  <Input
                    id="register-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+880 1711-000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={submitting || googlePending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-image">
                    Photo URL{" "}
                    <span className="text-xs text-muted-foreground">
                      (Optional)
                    </span>
                  </Label>
                  <Input
                    id="register-image"
                    type="url"
                    placeholder="https://..."
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    disabled={submitting || googlePending}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <div className="relative">
                  <Input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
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

              <div className="space-y-2">
                <Label htmlFor="register-confirm-password">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
                    disabled={submitting || googlePending}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    disabled={submitting || googlePending}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showConfirmPassword ? (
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
                    Creating account...
                  </>
                ) : (
                  "Create Account"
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
              Already have an account?{" "}
              <Link
                href={
                  nextPath
                    ? `/login?next=${encodeURIComponent(nextPath)}`
                    : "/login"
                }
                className="font-medium text-forest underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterSkeleton />}>
      <RegisterForm />
    </Suspense>
  );
}
