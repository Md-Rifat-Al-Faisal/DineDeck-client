"use client";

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

export function PackageMenuDialog({ pkg, open, onOpenChange }) {
  const menuItems = Array.isArray(pkg?.menuItems) ? pkg.menuItems : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {pkg?.name || "Catering Package Details"}
          </DialogTitle>
          <DialogDescription>
            Complete fixed-price catering specification and embedded course menu
          </DialogDescription>
        </DialogHeader>

        {pkg ? (
          <div className="space-y-4 text-sm">
            {pkg.image ? (
              <div className="aspect-[16/8] w-full overflow-hidden rounded-xl border border-border/80 bg-muted">
                <img
                  src={pkg.image}
                  alt={pkg.name}
                  className="size-full object-cover"
                />
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {pkg.category?.name ? (
                  <Badge variant="secondary">{pkg.category.name}</Badge>
                ) : null}
                <Badge variant={pkg.isActive ? "default" : "secondary"}>
                  {pkg.isActive ? "Active" : "Inactive"}
                </Badge>
                {pkg.isAdminHidden ? (
                  <Badge variant="destructive">Hidden by Admin</Badge>
                ) : null}
                {pkg.isFeatured ? (
                  <Badge
                    variant="outline"
                    className={getStatusBadgeClass("pending")}
                  >
                    Featured
                  </Badge>
                ) : null}
              </div>

              <div className="flex items-center gap-3 text-sm">
                <span className="font-heading text-lg font-bold tabular-nums text-foreground">
                  ৳{Number(pkg.pricePerPerson || 0).toLocaleString()}/person
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="size-3.5 text-primary" />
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

            <p className="leading-relaxed text-muted-foreground">
              {pkg.description}
            </p>

            {pkg.additionalInfo ? (
              <div className="rounded-xl border border-border/70 bg-secondary/35 p-3 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Service Notes:
                </span>{" "}
                {pkg.additionalInfo}
              </div>
            ) : null}

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-heading text-base font-semibold text-foreground">
                  Complete Embedded Menu ({menuItems.length}{" "}
                  {menuItems.length === 1 ? "Dish" : "Dishes"})
                </h4>
                <UtensilsCrossed className="size-4 text-primary" />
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
                      className="flex gap-3 rounded-xl border border-border/80 bg-secondary/20 p-3"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="size-14 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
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
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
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
