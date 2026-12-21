"use client";

import Link from "next/link";
import { ArrowLeft, LayoutDashboard, ShieldAlert } from "lucide-react";
import { getDashboardPath, useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UnauthorizedPage() {
  const { user, loading } = useAuth();

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <Card className="w-full max-w-md text-center shadow-sm">
        <CardHeader className="items-center justify-items-center gap-3 pt-2">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              Error 403 — Access Restricted
            </p>
            <CardTitle className="font-serif text-2xl font-semibold">
              Unauthorized Access
            </CardTitle>
            <CardDescription>
              Your current DineDeck role does not have permission to view this
              area.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-sm text-muted-foreground">
            {user
              ? `You are signed in as ${user.name || user.email} (${user.role}). Return to your dashboard or return to the homepage.`
              : "Please sign in with an authorized account or return to the homepage."}
          </p>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-center gap-3">
          {!loading && user && (
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href={getDashboardPath(user.role)} />}
            >
              <LayoutDashboard className="size-4" />
              Go to My Dashboard
            </Button>
          )}
          <Button
            variant={!loading && user ? "outline" : "default"}
            size="lg"
            nativeButton={false}
            render={<Link href="/" />}
          >
            <ArrowLeft className="size-4" />
            Back to Home
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
