"use client";

import { createElement, isValidElement, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, LogOut, Menu, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "cn";

function renderNavIcon(icon) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  return createElement(icon, { className: "size-4 shrink-0" });
}

function isRootDashboardHref(href) {
  return /^\/dashboard\/[^/]+\/?$/.test(href) || href === "/";
}

function getInitials(name, email) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function SidebarUserAvatar({ user }) {
  const [failedSrc, setFailedSrc] = useState("");
  const src = user?.image && user.image !== failedSrc ? user.image : "";

  if (src) {
    return (
      <img
        src={src}
        alt={user?.name || "User avatar"}
        onError={() => setFailedSrc(user.image)}
        className="size-9 shrink-0 rounded-full border border-sidebar-border object-cover"
      />
    );
  }

  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
      {getInitials(user?.name, user?.email)}
    </span>
  );
}

export function DashboardShell({ title, roleLabel, navItems = [], children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavActive = (href) => {
    if (!pathname || !href) return false;
    const cleanHref = href.endsWith("/") && href !== "/" ? href.slice(0, -1) : href;
    if (isRootDashboardHref(cleanHref)) {
      return pathname === cleanHref;
    }
    return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
  };

  const handleSignOut = async () => {
    try {
      await logout();
      toast.success("Signed out successfully.");
      setMobileOpen(false);
      router.push("/");
    } catch (err) {
      toast.error(err?.message || "Failed to sign out.");
    }
  };

  const renderSidebarBody = (onNavigate) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-5 py-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 text-sidebar-foreground transition-opacity hover:opacity-85"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UtensilsCrossed className="size-4" />
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight">
            DineDeck
          </span>
        </Link>
        {roleLabel ? (
          <Badge variant="secondary" className="capitalize">
            {roleLabel}
          </Badge>
        ) : null}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const active = isNavActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              {renderNavIcon(item.icon)}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 border-t border-sidebar-border p-4">
        {user ? (
          <div className="flex items-center gap-3 rounded-lg border border-sidebar-border/80 bg-background/60 px-3 py-2.5">
            <SidebarUserAvatar user={user} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {user.name || "DineDeck User"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <Link
            href="/"
            onClick={onNavigate}
            className={buttonVariants({
              variant: "outline",
              size: "default",
              className: "w-full justify-start",
            })}
          >
            <ArrowLeft className="size-4" />
            Back to Home
          </Link>
          <Button
            type="button"
            variant="ghost"
            onClick={handleSignOut}
            className="w-full justify-start text-muted-foreground hover:text-destructive"
          >
            <LogOut className="size-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-sidebar-border lg:bg-sidebar lg:text-sidebar-foreground">
        {renderSidebarBody(undefined)}
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  render={
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Open dashboard navigation"
                    />
                  }
                >
                  <Menu className="size-4" />
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="w-72 gap-0 bg-sidebar p-0 text-sidebar-foreground"
                >
                  <SheetHeader className="sr-only">
                    <SheetTitle>{title || "Dashboard Navigation"}</SheetTitle>
                  </SheetHeader>
                  {renderSidebarBody(() => setMobileOpen(false))}
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex min-w-0 items-center gap-2.5">
              <h1 className="truncate font-serif text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                {title || "Dashboard"}
              </h1>
            </div>
          </div>

          {user ? (
            <div className="flex shrink-0 items-center gap-2">
              <NotificationBell />
              <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:inline">
                {user.name || user.email}
              </span>
              {roleLabel ? (
                <Badge variant="outline" className="shrink-0 capitalize">
                  {roleLabel}
                </Badge>
              ) : null}
            </div>
          ) : null}
        </header>

        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default DashboardShell;
