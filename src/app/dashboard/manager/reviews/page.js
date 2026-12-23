"use client";

import { useEffect, useState } from "react";
import { MessageSquareQuote, Star } from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UI } from "@/lib/ui-theme";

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

function getInitials(name) {
  const source = (name || "VC").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function StarRating({ rating }) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${value} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <Star
          key={idx}
          className={
            idx < value
              ? "size-4 fill-gold text-gold"
              : "size-4 text-muted-foreground/25"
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
    <div className={UI.page.dashboard}>
      <div className="space-y-1">
        <h2 className={UI.section.dashboardTitle}>Customer Reviews</h2>
        <p className={UI.section.dashboardSubtitle}>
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
          <Card className={UI.card.kpi}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-2xl border border-gold/40 bg-forest text-gold shadow-xs">
                  <Star className="size-7 fill-current" />
                </div>
                <div>
                  <p className={UI.card.kpiLabel}>Overall Rating</p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="font-heading text-3xl font-semibold tabular-nums text-forest">
                      {ratingSummary.averageRating.toFixed(1)}
                    </span>
                    <span className="text-sm text-muted-foreground">/ 5.0</span>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className={UI.card.kpiLabel}>Verified Reviews</p>
                <p className={UI.card.kpiValue}>
                  {ratingSummary.reviewCount.toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>

          {reviews.length === 0 ? (
            <Card className={UI.card.empty}>
              <div className="mx-auto max-w-md space-y-3">
                <MessageSquareQuote className="mx-auto size-10 text-sage/70" />
                <h3 className="font-heading text-xl font-medium text-foreground">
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
                <Card key={rev.id} className={UI.card.default}>
                  <CardContent className="space-y-3 pt-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold-soft/55 text-xs font-semibold text-forest">
                          {getInitials(rev.customer?.name)}
                        </span>
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-foreground">
                              {rev.customer?.name || "Verified Customer"}
                            </span>
                            <Badge variant="secondary" className="text-forest">
                              {rev.packageNameSnapshot || "Catering Package"}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(rev.createdAt)}
                          </p>
                        </div>
                      </div>
                      <StarRating rating={rev.rating} />
                    </div>

                    <p className="break-words text-sm leading-relaxed text-foreground/90">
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
