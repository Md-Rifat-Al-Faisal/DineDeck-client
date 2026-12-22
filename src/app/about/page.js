import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChefHat,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "About DineDeck — Transparent Fixed-Price Event Catering",
  description:
    "Learn how DineDeck brings upfront per-person pricing, immutable menu snapshots, and pay-after-completion trust to catering in Dhaka.",
};

const ECOSYSTEM_ROLES = [
  {
    title: "Customers",
    subtitle: "Event Hosts & Corporate Planners",
    icon: Users,
    points: [
      "Browse fixed per-person catering packages with full dish lists upfront.",
      "Lock in server-verified pricing and immutable menu snapshots at booking.",
      "Track 4-stage execution live and pay via SSLCommerz only after completion.",
    ],
  },
  {
    title: "Admin-Vetted Catering Managers",
    subtitle: "Verified Kitchen & Banquet Partners",
    icon: ChefHat,
    points: [
      "Onboarded exclusively after DineDeck Admin verification and quality checks.",
      "Publish standardized packages with clear per-person rates and guest minimums.",
      "Manage Confirmed → Preparation → In Progress → Completed workflows cleanly.",
    ],
  },
  {
    title: "Platform Governance",
    subtitle: "DineDeck Admin Oversight",
    icon: ShieldCheck,
    points: [
      "Strict role-based authorization for catering partner accounts.",
      "Server-enforced pricing integrity, booking state rules, and payment gates.",
      "Verified post-payment reviews that reflect real, completed events.",
    ],
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      <section className="border-b border-border/70 bg-secondary/40">
        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-20">
          <Badge
            variant="secondary"
            className="mb-4 gap-1.5 border border-border bg-background/80 px-3 py-1"
          >
            <Sparkles className="size-3.5 text-primary" />
            Our Story &amp; Mission
          </Badge>
          <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Replacing Catering Guesswork with Culinary Clarity
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            DineDeck was built in Dhaka to end endless phone-call price
            haggling, vague menu promises, and stressful advance settlements for
            family celebrations and corporate gatherings.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Why DineDeck Exists
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
              Transparent Fixed Per-Person Catering Without Phone-Call Haggling
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Planning an event should be about welcoming guests, not chasing
              revised quotes over WhatsApp or worrying whether the delivered
              buffet matches what was promised.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              On DineDeck, every package displays an exact per-person rate,
              minimum guest requirement, and itemized menu. When you book, your
              dishes and pricing are preserved in an immutable snapshot, and you
              settle payment securely via SSLCommerz only after your event is
              marked completed.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <Card className="border-border/80 bg-card">
              <CardContent className="space-y-2 pt-2">
                <Award className="size-6 text-primary" />
                <h3 className="font-serif text-lg font-semibold text-foreground">
                  Fixed-Price Integrity
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Server-calculated totals ensure the price you see on the
                  package card is the exact rate used for your booking.
                </p>
              </CardContent>
            </Card>
            <Card className="border-border/80 bg-card">
              <CardContent className="space-y-2 pt-2">
                <CheckCircle2 className="size-6 text-primary" />
                <h3 className="font-serif text-lg font-semibold text-foreground">
                  Pay After Service
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Hosts pay only after kitchen execution reaches Completed,
                  aligning incentives around reliable delivery.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-secondary/30">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              How the Platform Works Together
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
              Three-Role Ecosystem Overview
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Every participant on DineDeck has clear responsibilities and
              safeguards built into the platform.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {ECOSYSTEM_ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <Card key={role.title} className="h-full border-border/80 bg-background">
                  <CardHeader className="space-y-2">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <CardTitle className="font-serif text-xl font-semibold">
                        {role.title}
                      </CardTitle>
                      <p className="mt-1 text-xs font-medium text-primary">
                        {role.subtitle}
                      </p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5 text-sm text-muted-foreground">
                      {role.points.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-card p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-foreground sm:text-3xl">
              Ready to Plan or Partner with DineDeck?
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              Explore fixed-price packages for your upcoming event or reach out
              to our Dhaka team to inquire about becoming a verified caterer.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/packages"
              className={buttonVariants({ size: "lg", className: "h-11 px-6" })}
            >
              <span>Browse Packages</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/contact"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-11 px-6",
              })}
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
