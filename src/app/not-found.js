import Link from "next/link";
import { Home, UtensilsCrossed } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-1 items-center justify-center px-6 py-20">
      <Card className="w-full max-w-md border-gold/35 bg-card text-center shadow-md">
        <CardHeader className="items-center justify-items-center gap-3 pt-4">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-forest text-gold">
            <UtensilsCrossed className="size-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Error 404 — Page Not Found
            </p>
            <h1 className="font-heading text-2xl font-semibold text-foreground">
              This Table Wasn&apos;t Found
            </h1>
            <CardDescription>
              The DineDeck page or menu you are looking for may have moved or no
              longer exists.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-sm text-muted-foreground">
            Head back to our homepage or browse curated event catering packages
            to continue planning your celebration.
          </p>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className={buttonVariants({ variant: "terracotta", size: "lg" })}
          >
            <Home className="size-4" />
            Back to Home
          </Link>
          <Link
            href="/packages"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <UtensilsCrossed className="size-4" />
            Explore Packages
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
