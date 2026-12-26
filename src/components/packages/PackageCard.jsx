"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Heart,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { UI } from "@/lib/ui-theme";
import { useWishlistToggle } from "@/lib/wishlist-store";
import { cn } from "cn";

export function PackageCard({ pkg, initialSaved = false, onWishlistToggle }) {
  const [failedSrc, setFailedSrc] = useState("");
  const reduceMotion = useReducedMotion();
  const { isCustomer, isSaved, toggling, handleToggle } = useWishlistToggle(
    pkg?.id,
    {
      initialSaved,
      onToggle: onWishlistToggle,
    }
  );

  const categoryName = pkg?.category?.name;
  const businessName =
    pkg?.manager?.businessName || pkg?.manager?.name || "Verified Caterer";
  const pricePerPerson = Number(pkg?.pricePerPerson || 0);
  const minGuests = Number(pkg?.minGuests || 1);
  const menuCount = Array.isArray(pkg?.menuItems) ? pkg.menuItems.length : 0;
  const reviewCount = Number(pkg?.ratingSummary?.reviewCount || 0);
  const averageRating = Number(pkg?.ratingSummary?.averageRating || 0);
  const imageSrc = pkg?.image && pkg.image !== failedSrc ? pkg.image : "";

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -6 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className="h-full"
    >
      <Card className={`${UI.card.hover} group/card h-full transition-all duration-300 hover:border-[#C6A36A] hover:shadow-[0_14px_34px_-10px_rgba(198,163,106,0.32)]`}>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={pkg?.name || "Catering package"}
              onError={() => setFailedSrc(pkg.image)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary/70 text-muted-foreground">
              <UtensilsCrossed className="size-8 opacity-40" />
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover/card:translate-x-full"
          />

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
            {categoryName ? (
              <Badge
                variant="secondary"
                className="border border-border/60 bg-background/92 text-forest backdrop-blur-sm"
              >
                {categoryName}
              </Badge>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-1.5">
              {reviewCount > 0 ? (
                <Badge
                  variant="secondary"
                  className="gap-1 border border-gold/40 bg-background/92 text-foreground backdrop-blur-sm"
                >
                  <Star className="size-3 fill-gold text-gold" />
                  <span className="tabular-nums">{averageRating.toFixed(1)}</span>
                  <span className="tabular-nums text-muted-foreground">
                    ({reviewCount})
                  </span>
                </Badge>
              ) : null}
              {pkg?.isFeatured ? (
                <Badge className="bg-forest text-forest-foreground shadow-xs">
                  Featured
                </Badge>
              ) : null}
            </div>
          </div>

          {isCustomer && pkg?.id ? (
            <button
              type="button"
              onClick={handleToggle}
              disabled={toggling}
              aria-pressed={isSaved}
              aria-label={
                isSaved ? "Remove from saved menus" : "Save menu to wishlist"
              }
              className={cn(
                "group/wish absolute right-3 bottom-3 z-10 flex size-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                isSaved
                  ? "border-gold bg-background/95 text-terracotta ring-1 ring-gold/45 hover:bg-background"
                  : "border-border/75 bg-background/90 text-forest hover:border-gold hover:bg-background hover:text-terracotta"
              )}
            >
              <Heart
                className={cn(
                  "size-4 transition-transform duration-200 group-hover/wish:scale-110",
                  isSaved
                    ? "fill-terracotta text-terracotta"
                    : "text-forest group-hover/wish:text-terracotta"
                )}
              />
            </button>
          ) : null}
        </div>

        <CardContent className="flex flex-1 flex-col gap-3 pt-4">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Building2 className="size-3.5 shrink-0 text-gold" />
              <span className="truncate">{businessName}</span>
            </p>
            <h3 className={`${UI.section.cardTitle} leading-snug line-clamp-1`}>
              {pkg?.name}
            </h3>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
            {pkg?.description}
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/80 pt-3 text-xs font-medium text-muted-foreground">
            <span className="text-sm font-semibold tabular-nums text-forest transition-transform duration-200 group-hover/card:scale-[1.03]">
              ৳{pricePerPerson.toLocaleString()}/person
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Users className="size-3.5 text-sage" />
              Min {minGuests} guests
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <UtensilsCrossed className="size-3.5 text-sage" />
              {menuCount} {menuCount === 1 ? "dish" : "dishes"}
            </span>
          </div>
        </CardContent>

        <CardFooter className="border-t-0 bg-transparent pt-0 pb-4">
          <Link
            href={`/packages/${pkg?.id}`}
            className={buttonVariants({
              variant: "default",
              className: "group w-full justify-between",
            })}
          >
            <span>See Full Menu</span>
            <ArrowRight className="size-4 opacity-75 transition-all duration-300 group-hover:translate-x-1.5 group-hover:opacity-100 group-hover/card:translate-x-1 group-hover/card:opacity-100" />
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
