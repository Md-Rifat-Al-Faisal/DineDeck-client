import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChefHat,
  ShieldCheck,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UI } from "@/lib/ui-theme";

export const metadata = {
  title: "About DineDeck — Transparent Fixed-Price Event Catering",
  description:
    "Learn how DineDeck brings upfront per-person pricing, immutable menu snapshots, and pay-after-completion trust to catering in Dhaka.",
};

const EDITORIAL_IMAGE =
  "https://images.unsplash.com/photo-1758810744028-689670b0877c?auto=format&fit=crop&w=1400&q=85";

const ECOSYSTEM_ROLES = [
  {
    title: "Event Hosts & Planners",
    subtitle: "Customers",
    icon: Users,
    points: [
      "Browse fixed per-person catering packages with full dish lists upfront.",
      "Lock in server-verified pricing and immutable menu snapshots at booking.",
      "Track 4-stage execution live and pay via SSLCommerz only after completion.",
    ],
  },
  {
    title: "Vetted Catering Kitchens",
    subtitle: "Authorized Partners",
    icon: ChefHat,
    points: [
      "Onboarded exclusively after DineDeck Admin verification and quality checks.",
      "Publish standardized packages with clear per-person rates and guest minimums.",
      "Manage Confirmed to Preparation, In Progress, and Completed workflows cleanly.",
    ],
  },
  {
    title: "Platform Governance",
    subtitle: "DineDeck Oversight",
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
      <section className={UI.section.heroBand}>
        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-20">
          <p className="mb-4 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            <span className="h-px w-6 bg-gold" aria-hidden="true" />
            Our Story &amp; Standards
            <span className="h-px w-6 bg-gold" aria-hidden="true" />
          </p>
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-forest-foreground sm:text-5xl">
            Replacing Catering Guesswork with Culinary Clarity
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-forest-foreground/80 sm:text-lg">
            DineDeck was built in Dhaka to end endless phone-call price
            haggling, vague menu promises, and stressful advance settlements for
            family celebrations and corporate gatherings.
          </p>
        </div>
      </section>

      <section className={UI.section.narrow}>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-gold/35 bg-forest shadow-lg">
              <div className="aspect-[4/3] w-full">
                <img
                  src={EDITORIAL_IMAGE}
                  alt="Festive banquet tables arranged for a curated celebration"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="border-t border-gold/25 bg-forest px-5 py-4 text-forest-foreground">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  Dhaka Hospitality Standard
                </p>
                <p className="mt-0.5 text-sm text-forest-foreground/85">
                  Every menu is vetted for clarity, portion honesty, and
                  punctual service execution.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <p className={UI.section.eyebrow}>
              <span className="h-px w-6 bg-gold" aria-hidden="true" />
              Why DineDeck Exists
            </p>
            <h2 className={UI.section.title}>
              Fixed Per-Person Catering Without Phone-Call Haggling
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

            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <Card className="border-border/80 bg-card shadow-xs">
                <CardContent className="space-y-2 pt-4">
                  <Award className="size-5 text-gold" />
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    Fixed-Price Integrity
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    Server-calculated totals ensure the published rate is the
                    exact rate locked for your booking.
                  </p>
                </CardContent>
              </Card>
              <Card className="border-border/80 bg-card shadow-xs">
                <CardContent className="space-y-2 pt-4">
                  <CheckCircle2 className="size-5 text-forest" />
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    Pay After Service
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    Hosts settle only after kitchen execution reaches Completed,
                    aligning incentives around delivery.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className={UI.section.mutedBand}>
        <div className={UI.section.narrow}>
          <div className={UI.section.intro}>
            <p className={UI.section.eyebrow}>
              <span className="h-px w-6 bg-gold" aria-hidden="true" />
              How the Platform Works Together
            </p>
            <h2 className={UI.section.title}>Three-Role Ecosystem Overview</h2>
            <p className={UI.section.subtitle}>
              Every participant on DineDeck has clear responsibilities and
              safeguards built into the platform.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {ECOSYSTEM_ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <Card
                  key={role.title}
                  className="h-full border-border/80 bg-card shadow-xs"
                >
                  <CardHeader className="space-y-2.5">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-forest text-gold">
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                        {role.subtitle}
                      </p>
                      <CardTitle className="mt-1 font-heading text-xl font-semibold text-foreground">
                        {role.title}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5 text-sm text-muted-foreground">
                      {role.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest" />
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
        <div className={UI.hero.ctaBanner}>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                Begin Planning
              </p>
              <h2 className="font-heading text-2xl font-semibold text-forest-foreground sm:text-3xl">
                Ready to Plan or Partner with DineDeck?
              </h2>
              <p className="max-w-xl text-sm text-forest-foreground/80 sm:text-base">
                Explore fixed-price packages for your upcoming event or reach
                out to our Dhaka team to inquire about becoming a verified
                caterer.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/packages"
                className={buttonVariants({
                  variant: "terracotta",
                  size: "lg",
                  className: UI.button.heroCta,
                })}
              >
                <span>Browse Packages</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contact"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-11 border-gold/45 bg-transparent px-6 text-forest-foreground hover:border-gold hover:bg-forest-foreground/10 hover:text-forest-foreground",
                })}
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
