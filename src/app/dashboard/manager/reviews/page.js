"use client";

import { useEffect, useState } from "react";
import { MessageSquareQuote, Star } from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function formatDate(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function StarRating({ rating }) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, idx) => (
        <Star
          key={idx}
          className={
            idx < value
              ? "size-4 fill-amber-500 text-amber-500"
              : "size-4 text-muted-foreground/30"
          }
        />
      ))}
    </div>
  );
}

export default function ManagerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [ratingSummary, setRatingSummary] = useState({
    averageRating: 0,
    reviewCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadReviews() {
      try {
        const res = await apiGet("/api/reviews/manager", { auth: true });
        if (!active) return;
        setReviews(Array.isArray(res?.data) ? res.data : []);
        if (res?.ratingSummary) {
          setRatingSummary({
            averageRating: Number(res.ratingSummary.averageRating || 0),
            reviewCount: Number(res.ratingSummary.reviewCount || 0),
          });
        }
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load reviews.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReviews();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Customer Reviews
        </h2>
        <p className="text-sm text-muted-foreground">
          Verified feedback submitted by customers after completed and paid
          catering events.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      ) : (
        <>
          <Card className="border-border/80">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Star className="size-7 fill-current" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Overall Rating
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-3xl font-semibold text-foreground">
                      {ratingSummary.averageRating.toFixed(1)}
                    </span>
                    <span className="text-sm text-muted-foreground">/ 5.0</span>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Verified Reviews
                </p>
                <p className="font-serif text-2xl font-semibold text-foreground">
                  {ratingSummary.reviewCount}
                </p>
              </div>
            </CardContent>
          </Card>

          {reviews.length === 0 ? (
            <Card className="border-border/80 bg-secondary/30 p-10 text-center">
              <div className="mx-auto max-w-md space-y-3">
                <MessageSquareQuote className="mx-auto size-10 text-muted-foreground/50" />
                <h3 className="font-serif text-xl font-medium text-foreground">
                  No customer reviews yet
                </h3>
                <p className="text-sm text-muted-foreground">
                  Reviews appear here once customers complete payment and rate
                  their catering experience.
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <Card key={rev.id} className="border-border/80">
                  <CardContent className="space-y-3 pt-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">
                            {rev.customer?.name || "Verified Customer"}
                          </span>
                          <Badge variant="secondary">
                            {rev.packageNameSnapshot || "Catering Package"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(rev.createdAt)}
                        </p>
                      </div>
                      <StarRating rating={rev.rating} />
                    </div>

                    <p className="text-sm leading-relaxed text-foreground/90">
                      {rev.comment}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
