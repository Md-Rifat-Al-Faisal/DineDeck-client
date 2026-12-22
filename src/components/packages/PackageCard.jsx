"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Star, Users, UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export function PackageCard({ pkg }) {
  const [failedSrc, setFailedSrc] = useState("");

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
    <Card className="group/card flex h-full flex-col overflow-hidden border-border/80 pt-0 transition-shadow duration-300 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={pkg?.name || "Catering package"}
            onError={() => setFailedSrc(pkg.image)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-secondary/70 text-muted-foreground">
            <UtensilsCrossed className="size-8 opacity-40" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          {categoryName ? (
            <Badge
              variant="secondary"
              className="bg-background/90 text-foreground backdrop-blur-sm"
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
                className="gap-1 bg-background/90 text-foreground backdrop-blur-sm"
              >
                <Star className="size-3 fill-amber-400 text-amber-500" />
                <span>{averageRating.toFixed(1)}</span>
                <span className="text-muted-foreground">({reviewCount})</span>
              </Badge>
            ) : null}
            {pkg?.isFeatured ? (
              <Badge className="bg-primary text-primary-foreground shadow-xs">
                Featured
              </Badge>
            ) : null}
          </div>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 pt-4">
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Building2 className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{businessName}</span>
          </p>
          <h3 className="font-serif text-lg font-semibold leading-snug text-foreground line-clamp-1">
            {pkg?.name}
          </h3>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
          {pkg?.description}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/70 pt-3 text-xs font-medium text-muted-foreground">
          <span className="text-sm font-semibold text-foreground">
            ৳{pricePerPerson.toLocaleString()}/person
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5 text-primary" />
            Min {minGuests} guests
          </span>
          <span className="inline-flex items-center gap-1">
            <UtensilsCrossed className="size-3.5 text-primary" />
            {menuCount} {menuCount === 1 ? "menu item" : "menu items"}
          </span>
        </div>
      </CardContent>

      <CardFooter className="border-t-0 bg-transparent pt-0 pb-4">
        <Link
          href={`/packages/${pkg?.id}`}
          className={buttonVariants({
            variant: "default",
            className: "w-full justify-between",
          })}
        >
          <span>View Details</span>
          <ArrowRight className="size-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}
