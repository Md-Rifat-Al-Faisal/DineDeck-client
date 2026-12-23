"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  CreditCard,
  FileText,
  Quote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { PackageCard } from "@/components/packages/PackageCard";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Pick Fixed-Price Package",
    description:
      "Browse curated menus with transparent per-person rates, minimum guest counts, and full dish breakdowns.",
    icon: UtensilsCrossed,
  },
  {
    step: "02",
    title: "Submit Event Booking",
    description:
      "Choose your event date, venue in Dhaka, and guest count. Your menu and pricing lock in immediately.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Track 4-Stage Execution",
    description:
      "Follow live catering progress from Confirmed → Preparation → In Progress → Completed in your dashboard.",
    icon: ClipboardCheck,
  },
  {
    step: "04",
    title: "Pay Securely After Completion",
    description:
      "Settle your bill via SSLCommerz only after your event is served and marked completed by your caterer.",
    icon: CreditCard,
  },
];

const TRUST_HIGHLIGHTS = [
  {
    title: "Server-Verified Pricing",
    description:
      "Every total is calculated server-side from fixed per-person rates with zero hidden service surprises.",
    icon: ShieldCheck,
  },
  {
    title: "Immutable Menu Snapshots",
    description:
      "Your booked dishes, portions, and rates are snapshotted at checkout so nothing changes mid-event.",
    icon: FileText,
  },
  {
    title: "Admin-Vetted Caterers",
    description:
      "Every catering partner is onboarded and verified directly by DineDeck Admins before listing packages.",
    icon: Award,
  },
  {
    title: "Verified Post-Payment Reviews",
    description:
      "Reviews are unlocked only after completed and paid events, keeping ratings authentic and trustworthy.",
    icon: CheckCircle2,
  },
];

function CategoryCard({ category, index }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
    >
      <Link
        href={`/packages?category=${encodeURIComponent(category.slug)}`}
        className="group block h-full"
      >
        <Card className="flex h-full flex-col overflow-hidden border-border/80 pt-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
            {category.image && !imgError ? (
              <img
                src={category.image}
                alt={category.name}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-secondary/70 text-muted-foreground">
                <UtensilsCrossed className="size-8 opacity-40" />
              </div>
            )}
          </div>
          <CardContent className="flex flex-1 flex-col gap-1.5 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                {category.name}
              </h3>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary" />
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
              {category.description}
            </p>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [categoriesRes, packagesRes, reviewsRes] = await Promise.all([
        apiGet("/api/categories"),
        apiGet("/api/packages?featured=true&limit=6"),
        apiGet("/api/reviews/featured?limit=6").catch(() => ({ data: [] })),
      ]);
      setCategories(Array.isArray(categoriesRes?.data) ? categoriesRes.data : []);
      setFeaturedPackages(
        Array.isArray(packagesRes?.data) ? packagesRes.data : []
      );
      setTestimonials(Array.isArray(reviewsRes?.data) ? reviewsRes.data : []);
    } catch (err) {
      setError(err?.message || "Unable to load live catering showcases.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      apiGet("/api/categories"),
      apiGet("/api/packages?featured=true&limit=6"),
      apiGet("/api/reviews/featured?limit=6").catch(() => ({ data: [] })),
    ])
      .then(([categoriesRes, packagesRes, reviewsRes]) => {
        if (!active) return;
        setCategories(
          Array.isArray(categoriesRes?.data) ? categoriesRes.data : []
        );
        setFeaturedPackages(
          Array.isArray(packagesRes?.data) ? packagesRes.data : []
        );
        setTestimonials(Array.isArray(reviewsRes?.data) ? reviewsRes.data : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Unable to load live catering showcases.");
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-secondary/50 via-background to-background">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="space-y-6 lg:col-span-6"
          >
            <Badge
              variant="secondary"
              className="gap-1.5 border border-border bg-background/80 px-3 py-1 text-xs font-medium"
            >
              <Sparkles className="size-3.5 text-primary" />
              Fixed-Price Event Catering in Dhaka
            </Badge>

            <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
              Curated Catering,{" "}
              <span className="text-primary">Zero Price Haggling.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Compare verified per-person packages, lock in immutable menu
              snapshots, track 4-stage kitchen execution live, and pay securely
              only after your event is completed.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/packages"
                className={buttonVariants({ size: "lg", className: "h-11 px-6" })}
              >
                <span>Explore Packages</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contact?type=partner"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 px-6",
                })}
              >
                Become a Partner
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-border/80 pt-6 text-sm">
              <div>
                <p className="font-serif text-xl font-semibold text-foreground">
                  100%
                </p>
                <p className="text-xs text-muted-foreground">
                  Upfront Per-Person Pricing
                </p>
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-foreground">
                  4-Stage
                </p>
                <p className="text-xs text-muted-foreground">
                  Live Execution Tracking
                </p>
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-foreground">
                  Post-Event
                </p>
                <p className="text-xs text-muted-foreground">
                  SSLCommerz Settlement
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-muted shadow-lg">
              <div className="aspect-[4/3] w-full">
                <img
                  src={HERO_IMAGE}
                  alt="Elegant banquet catering table prepared for a celebration"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute inset-x-4 bottom-4 rounded-xl border border-border/60 bg-background/92 p-4 backdrop-blur-md sm:inset-x-6 sm:bottom-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">
                      Pay-After-Completion Guarantee
                    </p>
                    <p className="font-serif text-base font-semibold text-foreground">
                      Settle your bill only after service is completed
                    </p>
                  </div>
                  <Badge variant="secondary">SSLCommerz Protected</Badge>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Browse by Occasion
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
              Catering Categories
            </h2>
          </div>
          <Link
            href="/packages"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <span>View All Packages</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={idx} className="overflow-hidden pt-0">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <CardContent className="space-y-2.5 pt-4">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="border-border/80 bg-secondary/30 p-8 text-center">
            <div className="mx-auto max-w-md space-y-3">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" size="sm" onClick={loadHomeData}>
                <RefreshCw className="size-4" />
                Retry Loading
              </Button>
            </div>
          </Card>
        ) : categories.length === 0 ? (
          <Card className="border-border/80 bg-secondary/30 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Catering categories are being curated. Check back shortly.
            </p>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id || category.slug}
                category={category}
                index={index}
              />
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-border/70 bg-secondary/30">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Chef-Crafted Selections
              </p>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
                Featured Packages
              </h2>
            </div>
            <Link
              href="/packages"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <span>Browse All Packages</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Card key={idx} className="overflow-hidden pt-0">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <CardContent className="space-y-3 pt-4">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-9 w-full rounded-lg" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : error ? (
            <Card className="border-border/80 bg-background p-8 text-center">
              <div className="mx-auto max-w-md space-y-3">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button variant="outline" size="sm" onClick={loadHomeData}>
                  <RefreshCw className="size-4" />
                  Retry Loading
                </Button>
              </div>
            </Card>
          ) : featuredPackages.length === 0 ? (
            <Card className="border-border/80 bg-background p-10 text-center">
              <div className="mx-auto max-w-md space-y-3">
                <p className="font-serif text-lg font-medium text-foreground">
                  No featured packages available right now
                </p>
                <p className="text-sm text-muted-foreground">
                  Explore our full catalog to discover fixed-price menus from
                  verified caterers.
                </p>
                <Link
                  href="/packages"
                  className={buttonVariants({ variant: "default", size: "sm" })}
                >
                  Browse All Packages
                </Link>
              </div>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPackages.map((pkg, index) => (
                <motion.div
                  key={pkg.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.06, 0.3),
                  }}
                >
                  <PackageCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Simple &amp; Accountable
          </p>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
            How Pay-After-Completion Works
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Designed to protect both event hosts and catering teams with clear
            milestones from booking to final settlement.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
              >
                <Card className="h-full border-border/80 bg-card">
                  <CardContent className="flex h-full flex-col gap-4 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-serif text-2xl font-semibold text-primary/40">
                        {item.step}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-serif text-lg font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border/70 bg-secondary/30">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Built on Clarity
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
              Trust &amp; Transparency Highlights
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_HIGHLIGHTS.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: index * 0.07 }}
                >
                  <Card className="h-full border-border/80 bg-background">
                    <CardContent className="space-y-3 pt-2">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </div>
                      <h3 className="font-serif text-base font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pt-16 pb-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Verified Post-Payment Feedback
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
              Client Testimonials
            </h2>
          </div>
          <Badge variant="secondary" className="w-fit">
            100% Completed &amp; Settled Events
          </Badge>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={idx} className="border-border/80">
                <CardContent className="space-y-3 pt-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-4 w-40" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : testimonials.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.07, 0.25) }}
              >
                <Card className="flex h-full flex-col justify-between border-border/80 bg-card">
                  <CardContent className="flex h-full flex-col justify-between gap-4 pt-2">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`size-4 ${
                                starIdx < Number(review.rating || 0)
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-muted-foreground/30"
                              }`}
                            />
                          ))}
                        </div>
                        <Quote className="size-4 text-primary/40" />
                      </div>
                      <p className="text-sm leading-relaxed text-foreground">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </div>

                    <div className="space-y-1 border-t border-border/70 pt-3">
                      <p className="text-sm font-semibold text-foreground">
                        {review.customer?.name || "Verified Event Host"}
                      </p>
                      {review.packageNameSnapshot ? (
                        review.packageId ? (
                          <Link
                            href={`/packages/${review.packageId}`}
                            className="inline-block text-xs font-medium text-primary hover:underline"
                          >
                            Booked: {review.packageNameSnapshot}
                          </Link>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            Booked: {review.packageNameSnapshot}
                          </p>
                        )
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="border-border/80 bg-secondary/25 p-8 text-center">
            <div className="mx-auto max-w-lg space-y-2">
              <CheckCircle2 className="mx-auto size-7 text-primary" />
              <p className="font-serif text-base font-medium text-foreground">
                Authentic Post-Settlement Reviews Only
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                DineDeck never displays fabricated quotes. Verified client
                testimonials appear automatically here as customers complete
                SSLCommerz settlement and review their events.
              </p>
            </div>
          </Card>
        )}
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-2xl border border-border bg-card p-8 shadow-sm sm:p-12"
        >
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                <ChefHat className="size-3.5" />
                For Catering Businesses
              </div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
                Partner with DineDeck to Grow Your Catering Kitchen
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Join our curated network of Dhaka caterers. Publish fixed-price
                packages, manage 4-stage event execution from one dashboard, and
                receive verified SSLCommerz payouts.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/contact?type=partner"
                className={buttonVariants({ size: "lg", className: "h-11 px-6" })}
              >
                <span>Apply as Catering Partner</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/about"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 px-6",
                })}
              >
                Learn How We Vet
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
