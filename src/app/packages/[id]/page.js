"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Heart,
  Info,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  User,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiGet, apiPost } from "@/lib/api-client";
import { useWishlistToggle } from "@/lib/wishlist-store";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { UI } from "@/lib/ui-theme";

const FOOD_CATEGORY_ORDER = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Other",
];

const EVENT_TYPES = [
  "Wedding",
  "Corporate",
  "Birthday",
  "Outdoor",
  "Family Event",
];

function getTomorrowDateString() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatReviewDate(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function StarRating({ rating }) {
  const rounded = Math.round(Number(rating) || 0);
  return (
    <div className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, idx) => (
        <Star
          key={idx}
          className={`size-4 ${
            idx < rounded
              ? "fill-gold text-gold"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

function TastingMenuRow({ item }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-start gap-3.5 py-3">
      {item.image && !imgError ? (
        <img
          src={item.image}
          alt={item.name}
          onError={() => setImgError(true)}
          className="size-14 shrink-0 rounded-lg border border-border/70 object-cover bg-muted"
        />
      ) : null}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-baseline gap-2">
          <h4 className="font-heading text-base font-semibold text-foreground">
            {item.name}
          </h4>
          <span
            aria-hidden="true"
            className="hidden flex-1 border-b border-dotted border-gold/45 sm:block"
          />
          <span className="shrink-0 text-[11px] font-medium uppercase tracking-wider text-sage">
            Included
          </span>
        </div>
        {item.description ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function PackageDetailsSkeleton() {
  return (
    <div className={UI.page.container}>
      <Skeleton className="mb-6 h-8 w-40" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
          <div className="space-y-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-4">
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function PackageDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  const id = typeof params?.id === "string" ? params.id : "";
  const [pkg, setPkg] = useState(null);
  const {
    isCustomer,
    isSaved,
    toggling: togglingWishlist,
    handleToggle: handleWishlistToggle,
  } = useWishlistToggle(pkg?.id || id);
  const [reviews, setReviews] = useState([]);
  const [ratingSummary, setRatingSummary] = useState({
    averageRating: 0,
    reviewCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coverError, setCoverError] = useState(false);

  const [eventType, setEventType] = useState("Wedding");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [guestCount, setGuestCount] = useState("50");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `bk-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const minDate = useMemo(() => getTomorrowDateString(), []);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadPackageAndReviews() {
      try {
        const [pkgRes, reviewsRes] = await Promise.all([
          apiGet(`/api/packages/${id}`),
          apiGet(`/api/reviews/package/${id}`),
        ]);

        if (!active) return;

        const pkgData = pkgRes?.data || null;
        setPkg(pkgData);
        setReviews(Array.isArray(reviewsRes?.data) ? reviewsRes.data : []);
        setRatingSummary(
          reviewsRes?.ratingSummary ||
            pkgData?.ratingSummary || {
              averageRating: 0,
              reviewCount: 0,
            }
        );

        if (pkgData?.minGuests) {
          setGuestCount(String(pkgData.minGuests));
        }
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err?.message || "Catering package not found.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPackageAndReviews();

    return () => {
      active = false;
    };
  }, [id]);

  const groupedMenuItems = useMemo(() => {
    const items = Array.isArray(pkg?.menuItems) ? pkg.menuItems : [];
    const groups = {};
    for (const category of FOOD_CATEGORY_ORDER) {
      groups[category] = [];
    }

    for (const item of items) {
      const key = FOOD_CATEGORY_ORDER.includes(item.foodCategory)
        ? item.foodCategory
        : "Other";
      groups[key].push(item);
    }

    return FOOD_CATEGORY_ORDER.filter((cat) => groups[cat].length > 0).map(
      (cat) => ({
        category: cat,
        items: groups[cat],
      })
    );
  }, [pkg]);

  if (loading) {
    return <PackageDetailsSkeleton />;
  }

  if (error || !pkg) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <Card className="w-full border-border/80 p-8">
          <div className="space-y-4">
            <UtensilsCrossed className="mx-auto size-10 text-muted-foreground/50" />
            <h1 className="font-heading text-2xl font-semibold text-foreground">
              Package Unavailable
            </h1>
            <p className="text-sm text-muted-foreground">
              {error || "We could not find the catering package you requested."}
            </p>
            <Link
              href="/packages"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              <ArrowLeft className="size-4" />
              Back to Packages
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const pricePerPerson = Number(pkg.pricePerPerson || 0);
  const minGuests = Number(pkg.minGuests || 1);
  const maxSliderGuests = Math.max(minGuests * 4, 500);
  const parsedGuestCount = Number.parseInt(guestCount, 10);
  const effectiveGuestCount =
    Number.isFinite(parsedGuestCount) && parsedGuestCount >= 1
      ? parsedGuestCount
      : minGuests;
  const sliderGuestValue = Math.min(
    Math.max(effectiveGuestCount, minGuests),
    maxSliderGuests
  );
  const estimatedTotal = pricePerPerson * effectiveGuestCount;

  const avgRating = Number(
    ratingSummary?.averageRating ?? pkg?.ratingSummary?.averageRating ?? 0
  );
  const reviewCount = Number(
    ratingSummary?.reviewCount ?? pkg?.ratingSummary?.reviewCount ?? 0
  );

  async function handleBookingSubmit(e) {
    e.preventDefault();

    if (!eventType.trim()) {
      toast.error("Please select an event type.");
      return;
    }
    if (!eventDate) {
      toast.error("Please select an event date.");
      return;
    }
    if (eventDate < minDate) {
      toast.error("Please select a future event date (at least tomorrow).");
      return;
    }
    if (!location.trim()) {
      toast.error("Please enter the event location.");
      return;
    }
    if (!Number.isInteger(parsedGuestCount) || parsedGuestCount < minGuests) {
      toast.error(`Minimum guest count for this package is ${minGuests}.`);
      return;
    }

    setSubmitting(true);
    try {
      await apiPost(
        "/api/bookings",
        {
          packageId: pkg.id,
          eventType: eventType.trim(),
          eventDate,
          location: location.trim(),
          guestCount: parsedGuestCount,
          specialInstructions: specialInstructions.trim(),
          idempotencyKey,
        },
        {
          auth: true,
          headers: { "Idempotency-Key": idempotencyKey },
        }
      );
      setIdempotencyKey(
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `bk-${Date.now()}-${Math.random().toString(36).slice(2)}`
      );
      toast.success("Booking request submitted successfully!");
      router.push("/dashboard/customer/bookings");
    } catch (err) {
      toast.error(err?.message || "Failed to submit booking request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="pb-24 lg:pb-12">
      <section className="relative overflow-hidden border-b border-gold/25 bg-forest text-forest-foreground">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/packages"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-foreground/80 transition-colors hover:text-gold"
            >
              <ArrowLeft className="size-4" />
              Back to all menus
            </Link>

            {isCustomer ? (
              <button
                type="button"
                onClick={handleWishlistToggle}
                disabled={togglingWishlist}
                aria-pressed={isSaved}
                aria-label={
                  isSaved ? "Remove from saved menus" : "Save menu to wishlist"
                }
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60",
                  isSaved
                    ? "border-gold bg-gold/20 text-forest-foreground shadow-xs hover:bg-gold/25"
                    : "border-gold/35 bg-forest-foreground/10 text-forest-foreground/90 hover:border-gold hover:bg-forest-foreground/15"
                )}
              >
                <Heart
                  className={cn(
                    "size-4 transition-transform duration-200",
                    isSaved
                      ? "scale-105 fill-terracotta text-terracotta"
                      : "text-gold"
                  )}
                />
                <span>{isSaved ? "Saved Menu" : "Save Menu"}</span>
              </button>
            ) : null}
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                {pkg.category?.name ? (
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                    <span className="h-px w-5 bg-gold" aria-hidden="true" />
                    {pkg.category.name}
                  </span>
                ) : null}
                {pkg.isFeatured ? (
                  <Badge className="border border-gold/40 bg-gold/20 text-gold">
                    Featured Menu
                  </Badge>
                ) : null}
              </div>

              <h1 className="font-heading text-3xl font-semibold tracking-tight text-forest-foreground sm:text-4xl lg:text-5xl">
                {pkg.name}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-forest-foreground/80 sm:text-base">
                {pkg.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
                <span className="font-heading text-2xl font-semibold tabular-nums text-gold">
                  ৳{pricePerPerson.toLocaleString()}
                  <span className="font-sans text-xs font-normal text-forest-foreground/75">
                    /person
                  </span>
                </span>
                <span className="h-4 w-px bg-forest-foreground/20" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 text-forest-foreground/85 tabular-nums">
                  <Users className="size-4 text-gold" />
                  Min {minGuests} guests
                </span>
                <span className="h-4 w-px bg-forest-foreground/20" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 text-forest-foreground/85 tabular-nums">
                  <Star className="size-4 fill-gold text-gold" />
                  {reviewCount > 0
                    ? `${avgRating.toFixed(1)} (${reviewCount} ${
                        reviewCount === 1 ? "review" : "reviews"
                      })`
                    : "New listing"}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <motion.div
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, x: 32, clipPath: "inset(0 0 0 100%)" }
                }
                animate={{ opacity: 1, x: 0, clipPath: "inset(0 0 0 0%)" }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.75,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-gold/30 bg-forest shadow-2xl"
              >
                {pkg.image && !coverError ? (
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    onError={() => setCoverError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-forest/70 text-forest-foreground/40">
                    <UtensilsCrossed className="size-12" />
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <div className={UI.page.detailContainer}>
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {pkg.additionalInfo ? (
              <div className="flex items-start gap-3 rounded-xl border border-gold/35 bg-gold-soft/45 p-4 text-sm text-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-forest" />
                <p className="leading-relaxed text-foreground/90">
                  {pkg.additionalInfo}
                </p>
              </div>
            ) : null}

            <section className="space-y-5">
              <Card className="border-gold/35 bg-card shadow-sm">
                <CardHeader className="border-b border-gold/30 pb-5 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                    Menu Details
                  </p>
                  <CardTitle className="font-heading text-2xl font-semibold text-forest sm:text-3xl">
                    What&apos;s included in this menu
                  </CardTitle>
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    Every dish listed here is included in your booking.
                  </p>
                </CardHeader>

                <CardContent className="pt-6">
                  {groupedMenuItems.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No dishes listed for this menu yet.
                    </p>
                  ) : (
                    <div className="space-y-7">
                      {groupedMenuItems.map((group, groupIdx) => (
                        <motion.div
                          key={group.category}
                          initial={
                            shouldReduceMotion ? false : { opacity: 0, y: 16 }
                          }
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.15 }}
                          transition={{
                            duration: 0.35,
                            delay: shouldReduceMotion ? 0 : groupIdx * 0.07,
                            ease: "easeOut",
                          }}
                          className="space-y-2"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-3">
                              <span className="h-px flex-1 bg-gold/40" aria-hidden="true" />
                              <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                                {group.category}
                              </h3>
                              <span className="h-px flex-1 bg-gold/40" aria-hidden="true" />
                            </div>
                            <motion.div
                              initial={shouldReduceMotion ? false : { scaleX: 0 }}
                              whileInView={{ scaleX: 1 }}
                              viewport={{ once: true, amount: 0.5 }}
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.55,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="h-px w-full origin-left bg-[#C6A36A]/50"
                            />
                          </div>
                          <div className="divide-y divide-border/60">
                            {group.items.map((item, idx) => (
                              <TastingMenuRow
                                key={`${group.category}-${item.name}-${idx}`}
                                item={item}
                              />
                            ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <div className="space-y-1">
                <p className={UI.section.eyebrow}>Your Caterer</p>
                <h2 className={UI.section.blockTitle}>About the Caterer</h2>
              </div>
              <Card className={UI.card.default}>
                <CardContent className="space-y-4 pt-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Building2 className="size-4 text-gold" />
                        <h3 className="font-heading text-xl font-semibold text-foreground">
                          {pkg.manager?.businessName ||
                            pkg.manager?.name ||
                            "Verified Catering Partner"}
                        </h3>
                      </div>
                      {pkg.manager?.name ? (
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="size-3.5" />
                          <span>Hosted by {pkg.manager.name}</span>
                        </p>
                      ) : null}
                    </div>
                    <Badge
                      variant="outline"
                      className="gap-1 border-status-success/35 bg-status-success-soft text-status-success"
                    >
                      <CheckCircle2 className="size-3.5" />
                      Verified Caterer
                    </Badge>
                  </div>

                  {pkg.manager?.businessDescription ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {pkg.manager.businessDescription}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border/70 pt-3 text-sm text-muted-foreground">
                    {pkg.manager?.phone ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-3.5 text-forest" />
                        {pkg.manager.phone}
                      </span>
                    ) : null}
                    {pkg.manager?.address ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-forest" />
                        {pkg.manager.address}
                      </span>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </section>

            <Separator />

            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className={UI.section.eyebrow}>Guest Feedback</p>
                  <h2 className={UI.section.blockTitle}>
                    Customer Reviews
                  </h2>
                  <p className={UI.section.dashboardSubtitle}>
                    From hosts whose events have been completed.
                  </p>
                </div>
                {reviewCount > 0 ? (
                  <div className="flex items-center gap-2 rounded-xl border border-gold/40 bg-card px-3.5 py-2 shadow-xs">
                    <StarRating rating={avgRating} />
                    <span className="text-sm font-semibold tabular-nums text-foreground">
                      {avgRating.toFixed(1)}
                    </span>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      ({reviewCount})
                    </span>
                  </div>
                ) : null}
              </div>

              {reviews.length === 0 ? (
                <Card className={UI.card.empty}>
                  <p className="text-sm text-muted-foreground">
                    No reviews yet for this menu.
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {reviews.map((review) => (
                    <Card key={review.id} className="border-border/80 bg-card">
                      <CardContent className="space-y-2.5 pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="font-medium text-foreground">
                              {review.customer?.name || "Verified Customer"}
                            </span>
                            <StarRating rating={review.rating} />
                          </div>
                          {review.createdAt ? (
                            <span className="text-xs text-muted-foreground">
                              {formatReviewDate(review.createdAt)}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {review.comment}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside
            id="booking-form"
            className="scroll-mt-24 lg:sticky lg:top-24 lg:col-span-4"
          >
            <Card className="border-gold/40 bg-card shadow-md">
              <CardHeader className="space-y-3 border-b border-border/70 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="font-heading text-xl font-semibold text-forest">
                    Reserve this menu
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className="gap-1 border-gold/40 bg-gold-soft/50 text-xs text-forest"
                  >
                    <ShieldCheck className="size-3.5 text-forest" />
                    Pay After Event
                  </Badge>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-heading text-2xl font-bold tabular-nums text-foreground">
                    ৳{pricePerPerson.toLocaleString()}
                    <span className="font-sans text-sm font-normal text-muted-foreground">
                      /person
                    </span>
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-muted-foreground">
                    <Users className="size-3.5 text-sage" />
                    Min {minGuests} guests
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  No payment needed today — you only pay after your event is
                  finished.
                </p>
              </CardHeader>

              <CardContent className="space-y-5 pt-5">
                {!user ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="guest-calc-count">
                          How many guests? (Min {minGuests})
                        </Label>
                        <span className="text-xs font-medium tabular-nums text-muted-foreground">
                          {effectiveGuestCount} guests
                        </span>
                      </div>
                      <input
                        type="range"
                        aria-label="Guest count slider"
                        min={minGuests}
                        max={maxSliderGuests}
                        step={1}
                        value={sliderGuestValue}
                        onChange={(e) => setGuestCount(e.target.value)}
                        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-terracotta"
                      />
                      <Input
                        id="guest-calc-count"
                        type="number"
                        min={minGuests}
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                      />
                    </div>

                    <div className={UI.card.subtle}>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Estimated total
                      </p>
                      <p className="mt-1 overflow-hidden font-heading text-2xl font-semibold tabular-nums text-forest">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span
                            key={estimatedTotal}
                            initial={
                              shouldReduceMotion
                                ? false
                                : { y: 10, opacity: 0 }
                            }
                            animate={{ y: 0, opacity: 1 }}
                            exit={
                              shouldReduceMotion
                                ? undefined
                                : { y: -10, opacity: 0 }
                            }
                            transition={{ duration: 0.18, ease: "easeOut" }}
                            className="inline-block"
                          >
                            ৳{estimatedTotal.toLocaleString()}
                          </motion.span>
                        </AnimatePresence>
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Your final total is confirmed automatically based on
                        your guest count.
                      </p>
                    </div>

                    <Link
                      href={`/login?next=/packages/${id}`}
                      className={buttonVariants({
                        variant: "terracotta",
                        size: "lg",
                        className: "w-full",
                      })}
                    >
                      Sign in to reserve
                    </Link>
                  </div>
                ) : user.role === "manager" || user.role === "admin" ? (
                  <div className="rounded-xl border border-border/80 bg-secondary/45 p-4 text-sm text-muted-foreground">
                    Bookings are available for customer accounts only.
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="booking-event-type">Event type</Label>
                      <Select value={eventType} onValueChange={setEventType}>
                        <SelectTrigger
                          id="booking-event-type"
                          className="h-10 w-full bg-card"
                        >
                          <SelectValue>{eventType}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {EVENT_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="booking-event-date">Event date</Label>
                      <div className="relative">
                        <Calendar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="booking-event-date"
                          type="date"
                          min={minDate}
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="pl-9"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="booking-location">
                        Event address
                      </Label>
                      <Input
                        id="booking-location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Banani Road 11, Dhaka"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="booking-guests">
                          Guest count (Min {minGuests})
                        </Label>
                        <span className="text-xs font-medium tabular-nums text-muted-foreground">
                          {effectiveGuestCount} guests
                        </span>
                      </div>
                      <input
                        type="range"
                        aria-label="Guest count slider"
                        min={minGuests}
                        max={maxSliderGuests}
                        step={1}
                        value={sliderGuestValue}
                        onChange={(e) => setGuestCount(e.target.value)}
                        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-terracotta"
                      />
                      <Input
                        id="booking-guests"
                        type="number"
                        min={minGuests}
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="booking-notes">
                        Notes for the caterer (optional)
                      </Label>
                      <Textarea
                        id="booking-notes"
                        rows={3}
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        placeholder="Dietary notes, serving time, or setup details..."
                      />
                    </div>

                    <div className={UI.card.subtle}>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Estimated total
                      </p>
                      <p className="mt-1 overflow-hidden font-heading text-2xl font-semibold tabular-nums text-forest">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span
                            key={estimatedTotal}
                            initial={
                              shouldReduceMotion
                                ? false
                                : { y: 10, opacity: 0 }
                            }
                            animate={{ y: 0, opacity: 1 }}
                            exit={
                              shouldReduceMotion
                                ? undefined
                                : { y: -10, opacity: 0 }
                            }
                            transition={{ duration: 0.18, ease: "easeOut" }}
                            className="inline-block"
                          >
                            ৳{estimatedTotal.toLocaleString()}
                          </motion.span>
                        </AnimatePresence>
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Your final total is confirmed automatically based on
                        your guest count.
                      </p>
                    </div>

                    <Button
                      type="submit"
                      variant="terracotta"
                      size="lg"
                      className="w-full"
                      disabled={submitting}
                    >
                      {submitting ? "Sending request..." : "Reserve this menu"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-gold/30 bg-background/95 px-4 py-3 shadow-lg backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-heading text-lg font-semibold tabular-nums text-forest">
              ৳{pricePerPerson.toLocaleString()}/person
            </p>
            <p className="text-xs tabular-nums text-muted-foreground">
              Min {minGuests} guests · Pay after event
            </p>
          </div>
          <a
            href="#booking-form"
            className={buttonVariants({
              variant: "terracotta",
              size: "default",
              className: "shrink-0",
            })}
          >
            Reserve this menu
          </a>
        </div>
      </div>
    </div>
  );
}

export default function PackageDetailsPage() {
  return (
    <Suspense fallback={<PackageDetailsSkeleton />}>
      <PackageDetailsContent />
    </Suspense>
  );
}
