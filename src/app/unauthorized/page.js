"use client";

import Link from "next/link";
import { ArrowLeft, LayoutDashboard, ShieldAlert } from "lucide-react";
import { getDashboardPath, useAuth } from "@/context/AuthContext";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export default function UnauthorizedPage() {
  const { user, loading } = useAuth();

  return (
    <div className="flex min-h-[70vh] flex-1 items-center justify-center px-6 py-20">
      <Card className="w-full max-w-md border-gold/35 bg-card text-center shadow-md">
        <CardHeader className="items-center justify-items-center gap-3 pt-4">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-status-danger-soft text-status-danger">
            <ShieldAlert className="size-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Error 403 — Access Restricted
            </p>
            <h1 className="font-heading text-2xl font-semibold text-foreground">
              Unauthorized Access
            </h1>
            <CardDescription>
              Your current DineDeck role does not have permission to view this
              area.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-sm text-muted-foreground">
            {user
              ? `You are signed in as ${user.name || user.email} (${user.role}). Return to your dashboard or head back to the homepage.`
              : "Please sign in with an authorized account or return to the homepage."}
          </p>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-center gap-3">
          {!loading && user ? (
            <Link
              href={getDashboardPath(user.role)}
              className={buttonVariants({ variant: "terracotta", size: "lg" })}
            >
              <LayoutDashboard className="size-4" />
              Go to My Dashboard
            </Link>
          ) : null}
          <Link
            href="/"
            className={buttonVariants({
              variant: !loading && user ? "outline" : "default",
              size: "lg",
            })}
          >
            <ArrowLeft className="size-4" />
            Back to Home
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
