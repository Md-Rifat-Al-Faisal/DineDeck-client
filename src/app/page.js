"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileText,
  Quote,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { PackageCard } from "@/components/packages/PackageCard";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { UI } from "@/lib/ui-theme";
import { cn } from "cn";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1742281257707-0c7f7e5ca9c6?auto=format&fit=crop&w=1400&q=85";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Select a Fixed-Price Menu",
    description:
      "Compare curated Dhaka catering packages with clear per-person rates, minimum guest counts, and complete course lists.",
    icon: UtensilsCrossed,
  },
  {
    step: "02",
    title: "Lock In Your Event Snapshot",
    description:
      "Submit your date, venue, and guest count. Your chosen dishes and per-person pricing are locked immediately.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Follow 4-Stage Execution",
    description:
      "Track live kitchen progress from Confirmed to Preparation, In Progress, and Completed in your dashboard.",
    icon: ClipboardCheck,
  },
  {
    step: "04",
    title: "Settle After Completion",
    description:
      "Complete payment through SSLCommerz only after your event is served and marked completed by your caterer.",
    icon: CreditCard,
  },
];

const TRUST_HIGHLIGHTS = [
  {
    title: "Server-Verified Pricing",
    description:
      "Every total is calculated server-side from fixed per-person rates with zero hidden surcharges.",
    icon: ShieldCheck,
  },
  {
    title: "Immutable Menu Snapshots",
    description:
      "Your booked courses, portions, and rates are permanently snapshotted at booking so nothing changes later.",
    icon: FileText,
  },
  {
    title: "Admin-Vetted Kitchens",
    description:
      "Every catering partner is personally reviewed and approved by DineDeck before publishing packages.",
    icon: Award,
  },
  {
    title: "Verified Post-Event Reviews",
    description:
      "Reviews unlock only after completed and settled events, ensuring every rating reflects a real gathering.",
    icon: CheckCircle2,
  },
];

function BentoCategoryCard({ category, index, isLarge, reduceMotion }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.24) }}
      className={cn(isLarge ? "sm:col-span-1 lg:col-span-3" : "sm:col-span-1 lg:col-span-2")}
    >
      <Link
        href={`/packages?category=${encodeURIComponent(category.slug)}`}
        className="group relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-2xl border border-border/80 bg-forest shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg sm:min-h-[280px]"
      >
        {category.image && !imgError ? (
          <img
            src={category.image}
            alt={category.name}
            onError={() => setImgError(true)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-forest text-forest-foreground/30">
            <UtensilsCrossed className="size-10" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/45 to-forest/10 transition-opacity duration-300 group-hover:from-forest/90"
        />
        <div className="relative z-10 space-y-1.5 p-6 text-forest-foreground">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
            Curated Collection
          </p>
          <div className="flex items-center justify-between gap-3">
            <h3
              className={cn(
                "font-heading font-semibold tracking-tight text-forest-foreground",
                isLarge ? "text-2xl sm:text-[1.65rem]" : "text-xl"
              )}
            >
              {category.name}
            </h3>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-forest/60 text-gold transition-transform duration-200 group-hover:translate-x-1">
              <ArrowRight className="size-4" />
            </span>
          </div>
          <p className="max-w-lg text-xs leading-relaxed text-forest-foreground/80 line-clamp-2 sm:text-sm">
            {category.description}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [categories, setCategories] = useState([]);
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [finderCategory, setFinderCategory] = useState("all");
  const [finderSearch, setFinderSearch] = useState("");

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [categoriesRes, packagesRes, reviewsRes] = await Promise.all([
        apiGet("/api/categories"),
        apiGet("/api/packages?featured=true&limit=4"),
        apiGet("/api/reviews/featured?limit=6").catch(() => ({ data: [] })),
      ]);
      setCategories(Array.isArray(categoriesRes?.data) ? categoriesRes.data : []);
      setFeaturedPackages(
        Array.isArray(packagesRes?.data) ? packagesRes.data.slice(0, 4) : []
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
      apiGet("/api/packages?featured=true&limit=4"),
      apiGet("/api/reviews/featured?limit=6").catch(() => ({ data: [] })),
    ])
      .then(([categoriesRes, packagesRes, reviewsRes]) => {
        if (!active) return;
        setCategories(
          Array.isArray(categoriesRes?.data) ? categoriesRes.data : []
        );
        setFeaturedPackages(
          Array.isArray(packagesRes?.data) ? packagesRes.data.slice(0, 4) : []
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

  const handleQuickFind = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (finderCategory && finderCategory !== "all") {
      params.set("category", finderCategory);
    }
    if (finderSearch.trim()) {
      params.set("search", finderSearch.trim());
    }
    const qs = params.toString();
    router.push(qs ? `/packages?${qs}` : "/packages");
  };

  const selectedFinderLabel =
    finderCategory === "all"
      ? "All Occasions"
      : categories.find((c) => c.slug === finderCategory)?.name || finderCategory;

  const displayedCategories = categories.slice(0, 5);

  return (
    <div className="flex flex-col">
      <section className={UI.hero.wrapper}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(198,163,106,0.14),transparent_52%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold"
              >
                <span className="h-px w-8 bg-gold" aria-hidden="true" />
                Dhaka Culinary &amp; Event Catering
              </motion.p>

              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: reduceMotion ? 0 : 0.08 }}
                className={UI.hero.title}
              >
                Banquet Dining,{" "}
                <span className={UI.hero.highlight}>
                  Crafted With Clarity.
                </span>
              </motion.h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.16 }}
                className={UI.hero.subtitle}
              >
                Explore fixed-price kacchi feasts, corporate buffets, and
                intimate family dawats from vetted Dhaka caterers. Lock in your
                menu snapshot, track 4-stage execution, and settle securely only
                after your event is served.
              </motion.p>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.22 }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <Link
                  href="/packages"
                  className={buttonVariants({
                    variant: "terracotta",
                    size: "lg",
                    className: UI.button.heroCta,
                  })}
                >
                  <span>Explore Catering Menus</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/contact?type=partner"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "h-11 border-gold/45 bg-transparent px-6 text-forest-foreground hover:border-gold hover:bg-forest-foreground/10 hover:text-forest-foreground",
                  })}
                >
                  Partner With DineDeck
                </Link>
              </motion.div>

              <motion.form
                onSubmit={handleQuickFind}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: reduceMotion ? 0 : 0.28 }}
                className="mt-2 rounded-2xl border border-gold/30 bg-background p-2.5 text-foreground shadow-xl"
              >
                <div className="grid gap-2 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <Select
                      value={finderCategory}
                      onValueChange={setFinderCategory}
                    >
                      <SelectTrigger
                        aria-label="Filter by occasion"
                        className="h-10 w-full border-border/80 bg-card text-foreground"
                      >
                        <SelectValue>{selectedFinderLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Occasions</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem
                            key={cat.id || cat.slug}
                            value={cat.slug}
                          >
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="relative sm:col-span-5">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="text"
                      value={finderSearch}
                      onChange={(e) => setFinderSearch(e.target.value)}
                      placeholder="Search kacchi, buffet, BBQ..."
                      aria-label="Search catering packages"
                      className="h-10 border-border/80 bg-card pl-9 text-foreground"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Button
                      type="submit"
                      variant="default"
                      className="h-10 w-full"
                    >
                      Find Menus
                    </Button>
                  </div>
                </div>
              </motion.form>

              <div className={UI.hero.statsGrid}>
                <div>
                  <p className={UI.hero.statValue}>100%</p>
                  <p className={UI.hero.statLabel}>Fixed Per-Person Pricing</p>
                </div>
                <div>
                  <p className={UI.hero.statValue}>4-Stage</p>
                  <p className={UI.hero.statLabel}>Live Kitchen Tracking</p>
                </div>
                <div>
                  <p className={UI.hero.statValue}>Post-Event</p>
                  <p className={UI.hero.statLabel}>SSLCommerz Settlement</p>
                </div>
              </div>
            </div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.14 }}
              className="lg:col-span-5"
            >
              <div className={UI.hero.mediaFrame}>
                <div className="aspect-[4/5] w-full sm:aspect-[4/3] lg:aspect-[4/5]">
                  <img
                    src={HERO_IMAGE}
                    alt="Traditional South Asian festive banquet spread prepared for a Dhaka gathering"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className={UI.hero.mediaOverlay}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Pay-After-Completion Guarantee
                  </p>
                  <p className="mt-1 font-heading text-base font-semibold text-forest-foreground">
                    Settle via SSLCommerz only after your celebration is served
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className={UI.section.default}>
        <div className={UI.section.header}>
          <div className="space-y-2">
            <p className={UI.section.eyebrow}>
              <span className="h-px w-6 bg-gold" aria-hidden="true" />
              Browse by Occasion
            </p>
            <h2 className={UI.section.title}>Popular Catering Categories</h2>
          </div>
          <Link
            href="/packages"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <span>View Full Catalog</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton
                key={idx}
                className={cn(
                  "h-[270px] w-full rounded-2xl",
                  idx < 2 ? "lg:col-span-3" : "lg:col-span-2"
                )}
              />
            ))}
          </div>
        ) : error ? (
          <Card className={UI.card.empty}>
            <div className="mx-auto max-w-md space-y-3">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" size="sm" onClick={loadHomeData}>
                <RefreshCw className="size-4" />
                Retry Loading
              </Button>
            </div>
          </Card>
        ) : displayedCategories.length === 0 ? (
          <Card className={UI.card.empty}>
            <p className="text-sm text-muted-foreground">
              Catering categories are being curated. Check back shortly.
            </p>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {displayedCategories.map((category, index) => (
              <BentoCategoryCard
                key={category.id || category.slug}
                category={category}
                index={index}
                isLarge={index < 2}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        )}
      </section>

      <section className={UI.section.mutedBand}>
        <div className={UI.section.default}>
          <div className={UI.section.header}>
            <div className="space-y-2">
              <p className={UI.section.eyebrow}>
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                Chef-Crafted Selections
              </p>
              <h2 className={UI.section.title}>Featured Packages</h2>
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Card key={idx} className="overflow-hidden pt-0">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <CardContent className="space-y-3 pt-4">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full rounded-lg" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : error ? (
            <Card className={UI.card.empty}>
              <div className="mx-auto max-w-md space-y-3">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button variant="outline" size="sm" onClick={loadHomeData}>
                  <RefreshCw className="size-4" />
                  Retry Loading
                </Button>
              </div>
            </Card>
          ) : featuredPackages.length === 0 ? (
            <Card className={UI.card.empty}>
              <div className="mx-auto max-w-md space-y-3">
                <p className="font-heading text-lg font-medium text-foreground">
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredPackages.map((pkg, index) => (
                <motion.div
                  key={pkg.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.24),
                  }}
                >
                  <PackageCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-b border-border/80 bg-background">
        <div className={UI.section.default}>
          <div className={UI.section.intro}>
            <p className={UI.section.eyebrow}>
              <span className="h-px w-6 bg-gold" aria-hidden="true" />
              Accountable From Kitchen to Table
            </p>
            <h2 className={UI.section.title}>
              How Pay-After-Completion Works
            </h2>
            <p className={UI.section.subtitle}>
              Four transparent milestones designed to protect hosts and reward
              punctual, high-craft catering teams.
            </p>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-7 right-12 left-12 hidden h-px bg-gold/45 lg:block"
            />
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.step}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: reduceMotion ? 0 : index * 0.07,
                    }}
                    className="relative flex flex-col gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="relative z-10 flex size-14 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-forest text-gold shadow-sm">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-heading text-2xl font-semibold tabular-nums text-gold">
                        {item.step}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className={UI.section.cardTitle}>{item.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className={UI.section.mutedBand}>
        <div className={UI.section.default}>
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
              <p className={UI.section.eyebrow}>
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                Why Choose DineDeck
              </p>
              <h2 className={UI.section.title}>
                Hospitality Built on Verified Trust
              </h2>
              <p className={UI.section.subtitle}>
                No opaque quotes, no last-minute menu substitutions, and no
                upfront payment pressure before your guests have been served.
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className={buttonVariants({ variant: "outline", size: "default" })}
                >
                  <span>Read Our Standards</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
              {TRUST_HIGHLIGHTS.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: reduceMotion ? 0 : index * 0.06,
                    }}
                  >
                    <Card className="h-full border-border/80 bg-card shadow-xs">
                      <CardContent className="space-y-3 pt-5">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-forest/10 text-forest">
                          <Icon className="size-5" />
                        </div>
                        <h3 className="font-heading text-lg font-semibold text-foreground">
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
        </div>
      </section>

      {!loading && testimonials.length > 0 ? (
        <section className={UI.section.compactTop}>
          <div className={UI.section.header}>
            <div className="space-y-2">
              <p className={UI.section.eyebrow}>
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                Verified Post-Payment Feedback
              </p>
              <h2 className={UI.section.title}>From Our Hosts</h2>
            </div>
            <Badge
              variant="outline"
              className="w-fit border-gold/40 bg-gold-soft/50 text-forest"
            >
              100% Completed &amp; Settled Events
            </Badge>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((review, index) => (
              <motion.div
                key={review.id}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.24),
                }}
              >
                <Card className="flex h-full flex-col justify-between border-border/80 bg-card shadow-xs">
                  <CardContent className="flex h-full flex-col justify-between gap-4 pt-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={cn(
                                "size-4",
                                starIdx < Number(review.rating || 0)
                                  ? "fill-gold text-gold"
                                  : "text-muted-foreground/30"
                              )}
                            />
                          ))}
                        </div>
                        <Quote className="size-4 text-gold/60" />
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
                            className="inline-block text-xs font-medium text-forest hover:underline"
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
        </section>
      ) : null}

      <section className={UI.section.default}>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className={UI.hero.ctaBanner}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-gold/10 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                For Catering Kitchens
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-tight text-forest-foreground sm:text-4xl">
                Partner With DineDeck to Grow Your Culinary Business
              </h2>
              <p className="text-sm leading-relaxed text-forest-foreground/80 sm:text-base">
                Join our curated network of Dhaka caterers. Publish fixed-price
                packages, manage 4-stage event execution from one dashboard, and
                receive verified SSLCommerz settlements.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/contact?type=partner"
                className={buttonVariants({
                  variant: "terracotta",
                  size: "lg",
                  className: UI.button.heroCta,
                })}
              >
                <span>Apply as Partner</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/about"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-11 border-gold/45 bg-transparent px-6 text-forest-foreground hover:border-gold hover:bg-forest-foreground/10 hover:text-forest-foreground",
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
