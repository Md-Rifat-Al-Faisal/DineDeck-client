"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <Card className="w-full max-w-lg border-gold/35 bg-card shadow-md">
        <CardContent className="flex flex-col items-center gap-5 pt-8 pb-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-status-danger-soft text-status-danger">
            <AlertTriangle className="size-7" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Unexpected Error
            </p>
            <h1 className="font-heading text-2xl font-semibold text-foreground">
              Something Went Wrong
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              We encountered an unexpected problem while preparing this page.
              You can retry loading the view or return to the homepage.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              variant="terracotta"
              size="lg"
              onClick={() => reset()}
            >
              <RotateCcw className="size-4" />
              Try Again
            </Button>
            <Link
              href="/"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              <Home className="size-4" />
              Back to Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
