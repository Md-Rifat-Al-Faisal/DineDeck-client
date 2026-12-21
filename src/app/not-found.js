import Link from "next/link";
import { Home, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <Card className="w-full max-w-md text-center shadow-sm">
        <CardHeader className="items-center justify-items-center gap-3 pt-2">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <UtensilsCrossed className="size-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              Error 404 — Page Not Found
            </p>
            <CardTitle className="font-serif text-2xl font-semibold">
              This Table Wasn&apos;t Found
            </CardTitle>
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
          <Button size="lg" nativeButton={false} render={<Link href="/" />}>
            <Home className="size-4" />
            Back to Home
          </Button>
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href="/packages" />}
          >
            <UtensilsCrossed className="size-4" />
            Explore Packages
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
