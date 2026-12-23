"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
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
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

function MenuItemCard({ item }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-start gap-3.5 rounded-xl border border-border/80 bg-card p-3.5">
      {item.image && !imgError ? (
        <img
          src={item.image}
          alt={item.name}
          onError={() => setImgError(true)}
          className="size-16 shrink-0 rounded-lg object-cover bg-muted"
        />
      ) : (
        <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-secondary/70 text-muted-foreground">
          <UtensilsCrossed className="size-5 opacity-45" />
        </div>
      )}
      <div className="min-w-0 flex-1 space-y-1">
        <h4 className="font-medium text-foreground">{item.name}</h4>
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
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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

  const id = typeof params?.id === "string" ? params.id : "";

  const [pkg, setPkg] = useState(null);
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
            <h1 className="font-serif text-2xl font-semibold text-foreground">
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
  const parsedGuestCount = Number.parseInt(guestCount, 10);
  const effectiveGuestCount =
    Number.isFinite(parsedGuestCount) && parsedGuestCount >= 1
      ? parsedGuestCount
      : minGuests;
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
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6">
        <Link
          href="/packages"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          Back to Packages
        </Link>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border/80 bg-muted">
            {pkg.image && !coverError ? (
              <img
                src={pkg.image}
                alt={pkg.name}
                onError={() => setCoverError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-secondary/70 text-muted-foreground">
                <UtensilsCrossed className="size-12 opacity-40" />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {pkg.category?.name ? (
                <Badge variant="secondary">{pkg.category.name}</Badge>
              ) : null}
              {pkg.isFeatured ? <Badge>Featured</Badge> : null}
              <Badge variant="outline" className="gap-1.5">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {reviewCount > 0
                  ? `${avgRating.toFixed(1)} (${reviewCount} ${
                      reviewCount === 1 ? "review" : "reviews"
                    })`
                  : "No reviews yet"}
              </Badge>
            </div>

            <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {pkg.name}
            </h1>

            <p className="text-base leading-relaxed text-muted-foreground">
              {pkg.description}
            </p>

            {pkg.additionalInfo ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-secondary/40 p-4 text-sm text-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                <p className="leading-relaxed text-muted-foreground">
                  {pkg.additionalInfo}
                </p>
              </div>
            ) : null}
          </div>

          <Separator />

          <section className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Embedded Menu Items
              </h2>
              <p className="text-sm text-muted-foreground">
                Fixed course breakdown locked into your booking snapshot.
              </p>
            </div>

            {groupedMenuItems.length === 0 ? (
              <Card className="border-border/80 bg-secondary/30 p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  No menu items listed for this package yet.
                </p>
              </Card>
            ) : (
              <div className="space-y-6">
                {groupedMenuItems.map((group) => (
                  <div key={group.category} className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {group.category}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {group.items.map((item, idx) => (
                        <MenuItemCard
                          key={`${group.category}-${item.name}-${idx}`}
                          item={item}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <Separator />

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-foreground">
              Caterer Profile
            </h2>
            <Card className="border-border/80">
              <CardContent className="space-y-4 pt-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Building2 className="size-4 text-primary" />
                      <h3 className="font-serif text-xl font-semibold text-foreground">
                        {pkg.manager?.businessName ||
                          pkg.manager?.name ||
                          "Verified Catering Partner"}
                      </h3>
                    </div>
                    {pkg.manager?.name ? (
                      <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="size-3.5" />
                        <span>Managed by {pkg.manager.name}</span>
                      </p>
                    ) : null}
                  </div>
                  <Badge variant="secondary" className="gap-1">
                    <CheckCircle2 className="size-3.5 text-primary" />
                    Admin Verified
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
                      <Phone className="size-3.5 text-primary" />
                      {pkg.manager.phone}
                    </span>
                  ) : null}
                  {pkg.manager?.address ? (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-primary" />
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
              <div>
                <h2 className="font-serif text-2xl font-semibold text-foreground">
                  Verified Customer Reviews
                </h2>
                <p className="text-sm text-muted-foreground">
                  Submitted only after completed and paid events.
                </p>
              </div>
              {reviewCount > 0 ? (
                <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-secondary/40 px-3.5 py-2">
                  <StarRating rating={avgRating} />
                  <span className="text-sm font-semibold text-foreground">
                    {avgRating.toFixed(1)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({reviewCount})
                  </span>
                </div>
              ) : null}
            </div>

            {reviews.length === 0 ? (
              <Card className="border-border/80 bg-secondary/30 p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No verified reviews yet
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <Card key={review.id} className="border-border/80">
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

        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <Card className="border-border/80 shadow-sm">
            <CardHeader className="space-y-3 border-b border-border/70 pb-4">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="font-serif text-xl font-semibold">
                  Book This Package
                </CardTitle>
                <Badge variant="secondary" className="gap-1 text-xs">
                  <ShieldCheck className="size-3.5 text-primary" />
                  Pay After Completion
                </Badge>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-2xl font-bold text-foreground">
                  ৳{pricePerPerson.toLocaleString()}
                  <span className="text-sm font-normal text-muted-foreground">
                    /person
                  </span>
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <Users className="size-3.5 text-primary" />
                  Min {minGuests} guests
                </span>
              </div>
            </CardHeader>

            <CardContent className="space-y-5 pt-5">
              {!user ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="guest-calc-count">
                      Estimate Guests (Min {minGuests})
                    </Label>
                    <Input
                      id="guest-calc-count"
                      type="number"
                      min={minGuests}
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                    />
                  </div>

                  <div className="rounded-xl border border-border/80 bg-secondary/40 p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Estimated Total
                    </p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-foreground">
                      ৳{estimatedTotal.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Final total is calculated and verified by the server.
                    </p>
                  </div>

                  <Link
                    href={`/login?next=/packages/${id}`}
                    className={buttonVariants({
                      variant: "default",
                      className: "w-full",
                    })}
                  >
                    Sign in to Book
                  </Link>
                </div>
              ) : user.role === "manager" || user.role === "admin" ? (
                <div className="rounded-xl border border-border/80 bg-muted/60 p-4 text-sm text-muted-foreground">
                  Booking requests are available for Customer accounts only.
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Event Type</Label>
                    <Select value={eventType} onValueChange={setEventType}>
                      <SelectTrigger className="w-full">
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
                    <Label htmlFor="booking-event-date">Event Date</Label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="booking-event-date"
                        type="date"
                        min={minDate}
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="pl-8"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="booking-location">Event Venue / Address</Label>
                    <Input
                      id="booking-location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Banani Road 11, Dhaka"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="booking-guests">
                      Guest Count (Min {minGuests})
                    </Label>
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
                      Special Instructions (Optional)
                    </Label>
                    <Textarea
                      id="booking-notes"
                      rows={3}
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      placeholder="Dietary notes, serving time, or setup details..."
                    />
                  </div>

                  <div className="rounded-xl border border-border/80 bg-secondary/40 p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Estimated Total
                    </p>
                    <p className="mt-1 font-serif text-2xl font-semibold text-foreground">
                      ৳{estimatedTotal.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Final total is calculated and verified by the server.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? "Submitting Request..." : "Submit Booking Request"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </aside>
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
