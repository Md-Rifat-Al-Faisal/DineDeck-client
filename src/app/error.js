"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <Card className="w-full max-w-lg border-border/80 shadow-sm">
        <CardContent className="flex flex-col items-center gap-5 pt-8 pb-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-7" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              Something went wrong
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              We encountered an unexpected problem while preparing this page.
              You can retry loading the view or return to the homepage.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button type="button" onClick={() => reset()} className="gap-2">
              <RotateCcw className="size-4" />
              Try Again
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/" />}
              className="gap-2"
            >
              <Home className="size-4" />
              Back to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
