"use client";

import { useState } from "react";
import { Users, UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { getStatusBadgeClass } from "@/lib/ui-theme";

function MenuDishThumbnail({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState("");
  const validSrc = src && src !== failedSrc ? src : "";

  if (!validSrc) {
    return (
      <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-secondary/60 text-muted-foreground">
        <UtensilsCrossed className="size-4 opacity-50" />
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      onError={() => setFailedSrc(src)}
      className="size-14 shrink-0 rounded-lg border border-border object-cover"
    />
  );
}

export function PackageMenuDialog({ pkg, open, onOpenChange }) {
  const [failedCoverSrc, setFailedCoverSrc] = useState("");
  const menuItems = Array.isArray(pkg?.menuItems) ? pkg.menuItems : [];
  const coverSrc =
    pkg?.image && pkg.image !== failedCoverSrc ? pkg.image : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-2xl">
        <DialogHeader className="pr-6">
          <DialogTitle className="font-heading text-xl text-forest">
            {pkg?.name || "Catering Package Details"}
          </DialogTitle>
          <DialogDescription>
            Complete fixed-price catering specification and embedded course menu
          </DialogDescription>
        </DialogHeader>

        {pkg ? (
          <div className="min-w-0 space-y-4 text-sm">
            {coverSrc ? (
              <div className="aspect-[16/8] w-full overflow-hidden rounded-xl border border-border/80 bg-muted">
                <img
                  src={coverSrc}
                  alt={pkg.name}
                  onError={() => setFailedCoverSrc(pkg.image)}
                  className="size-full object-cover"
                />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/30 bg-secondary/45 p-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {pkg.category?.name ? (
                  <Badge variant="secondary" className="text-forest">
                    {pkg.category.name}
                  </Badge>
                ) : null}
                <Badge
                  variant="outline"
                  className={getStatusBadgeClass(
                    pkg.isActive ? "active" : "inactive"
                  )}
                >
                  {pkg.isActive ? "Active" : "Inactive"}
                </Badge>
                {pkg.isAdminHidden ? (
                  <Badge variant="destructive">Hidden by Admin</Badge>
                ) : null}
                {pkg.isFeatured ? (
                  <Badge
                    variant="outline"
                    className="border-gold/45 bg-gold-soft text-forest"
                  >
                    Featured
                  </Badge>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="font-heading text-lg font-bold tabular-nums text-forest">
                  ৳{Number(pkg.pricePerPerson || 0).toLocaleString()}/person
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="size-3.5 text-sage" />
                  Min {pkg.minGuests} guests
                </span>
              </div>
            </div>

            {pkg.manager ? (
              <p className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Caterer:</span>{" "}
                {pkg.manager.businessName || pkg.manager.name || "—"}
              </p>
            ) : null}

            <p className="break-words leading-relaxed text-muted-foreground">
              {pkg.description}
            </p>

            {pkg.additionalInfo ? (
              <div className="rounded-xl border border-border/80 bg-secondary/35 p-3 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Service Notes:
                </span>{" "}
                {pkg.additionalInfo}
              </div>
            ) : null}

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading text-base font-semibold text-foreground">
                  Complete Embedded Menu ({menuItems.length}{" "}
                  {menuItems.length === 1 ? "Dish" : "Dishes"})
                </h4>
                <UtensilsCrossed className="size-4 shrink-0 text-gold" />
              </div>

              {menuItems.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No embedded menu items listed.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {menuItems.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex gap-3 rounded-xl border border-border/80 bg-secondary/25 p-3"
                    >
                      {item.image ? (
                        <MenuDishThumbnail src={item.image} alt={item.name} />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-1.5">
                          <p className="font-medium text-foreground">
                            {item.name}
                          </p>
                          {item.foodCategory ? (
                            <Badge
                              variant="secondary"
                              className="shrink-0 text-[10px]"
                            >
                              {item.foodCategory}
                            </Badge>
                          ) : null}
                        </div>
                        {item.description ? (
                          <p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
