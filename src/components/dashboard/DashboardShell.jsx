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
import { UI } from "@/lib/ui-theme";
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
      <div className={UI.sidebar.brandBar}>
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 text-sidebar-foreground transition-opacity hover:opacity-85"
        >
          <span className={UI.sidebar.brandIcon}>
            <UtensilsCrossed className="size-4" />
          </span>
          <span className={UI.sidebar.brandText}>
            DineDeck
          </span>
        </Link>
        {roleLabel ? (
          <Badge variant="secondary" className="capitalize">
            {roleLabel}
          </Badge>
        ) : null}
      </div>

      <nav className={UI.sidebar.nav}>
        {navItems.map((item) => {
          const active = isNavActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                UI.sidebar.link,
                active ? UI.sidebar.linkActive : UI.sidebar.linkInactive
              )}
            >
              {renderNavIcon(item.icon)}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className={UI.sidebar.footer}>
        {user ? (
          <div className={UI.sidebar.userCard}>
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
    <div className={UI.sidebar.shell}>
      <aside className={UI.sidebar.aside}>
        {renderSidebarBody(undefined)}
      </aside>

      <div className={UI.sidebar.mainOffset}>
        <header className={UI.sidebar.topbar}>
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
                  className={UI.sidebar.mobileSheet}
                >
                  <SheetHeader className="sr-only">
                    <SheetTitle>{title || "Dashboard Navigation"}</SheetTitle>
                  </SheetHeader>
                  {renderSidebarBody(() => setMobileOpen(false))}
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex min-w-0 items-center gap-2.5">
              <h1 className={UI.sidebar.topbarTitle}>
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

        <div className={UI.sidebar.contentWrap}>
          <div className={UI.sidebar.contentInner}>{children}</div>
        </div>
      </div>
    </div>
  );
}

export default DashboardShell;
