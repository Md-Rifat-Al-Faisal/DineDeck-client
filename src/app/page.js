"use client";

import { useSyncExternalStore } from "react";
import { UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export default function HomePage() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const appName = process.env.NEXT_PUBLIC_APP_NAME || "DineDeck";

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="max-w-xl space-y-6 rounded-2xl border border-border bg-card p-10 shadow-sm">
        <div className="flex items-center justify-center gap-2">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <span
              className={`size-2 rounded-full ${
                isClient ? "bg-emerald-600 animate-pulse" : "bg-muted-foreground"
              }`}
            />
            {isClient ? "Client Ready" : "Initializing"}
          </Badge>
        </div>

        <div className="space-y-3">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <UtensilsCrossed className="size-6" />
          </div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground">
            {appName}
          </h1>
          <p className="text-base text-muted-foreground">
            Curated Catering &amp; Event Dining — Next.js App Router, Tailwind CSS,
            and ShadCN UI hospitality foundation is configured and ready.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            onClick={() =>
              toast.success("DineDeck client theme & Toaster verified.")
            }
          >
            Verify Setup
          </Button>
          <Badge variant="outline">Plain JavaScript</Badge>
        </div>
      </div>
    </main>
  );
}
