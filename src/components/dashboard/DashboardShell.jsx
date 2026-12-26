"use client";

import {
  createElement,
  isValidElement,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, LogOut, Menu } from "lucide-react";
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

function renderNavIcon(icon, active) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  return createElement(icon, {
    className: cn(
      "size-4 shrink-0 transition-colors",
      active
        ? "text-gold"
        : "text-forest-foreground/65 group-hover:text-gold/90"
    ),
  });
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
        className="size-9 shrink-0 rounded-full border border-gold/40 object-cover"
      />
    );
  }

  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/18 text-xs font-semibold text-gold">
      {getInitials(user?.name, user?.email)}
    </span>
  );
}

const subscribeNoop = () => () => {};

function useHasMounted() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

export function DashboardShell({ title, roleLabel, navItems = [], children }) {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useHasMounted();
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = mounted ? Boolean(prefersReducedMotion) : false;
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavActive = (href) => {
    if (!pathname || !href) return false;
    const cleanHref =
      href.endsWith("/") && href !== "/" ? href.slice(0, -1) : href;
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
          className="flex items-center gap-2.5 text-forest-foreground transition-opacity hover:opacity-90"
        >
          <span className="flex size-9 items-center justify-center rounded-xl border border-[#C6A36A]/40 bg-[#183D32] shadow-xs">
            <svg
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
              className="size-6"
            >
              <path
                d="M20 4.5L21 6.8L23.3 7.8L21 8.8L20 11.1L19 8.8L16.7 7.8L19 6.8L20 4.5Z"
                fill="#C6A36A"
              />
              <path
                d="M13.5 9.5C13.8 8.2 14.8 7.3 15.3 6.2"
                stroke="#C6A36A"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M26.5 9.5C26.2 8.2 25.2 7.3 24.7 6.2"
                stroke="#C6A36A"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M9 26.5C9 17.4 13.8 12.2 20 12.2C26.2 12.2 31 17.4 31 26.5"
                stroke="#C6A36A"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M12.2 26.5C12.2 19.8 15.4 15.8 20 15.8C24.6 15.8 27.8 19.8 27.8 26.5"
                stroke="#FAF7F2"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M17.4 17.2V20.2M15.8 17.2V19.6C15.8 20.6 16.5 21.3 17.4 21.3C18.3 21.3 19 20.6 19 19.6V17.2M17.4 21.3V25.2"
                stroke="#FAF7F2"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M21.2 24.8C21.2 21.6 22.8 18.8 25.4 17.6C25.2 20.8 23.6 23.6 21.2 24.8Z"
                fill="#C6A36A"
              />
              <path
                d="M6.5 27.5H33.5"
                stroke="#C6A36A"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M10.5 31.2H29.5"
                stroke="#FAF7F2"
                strokeOpacity="0.85"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M14 27.5V31.2M26 27.5V31.2"
                stroke="#C6A36A"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-heading text-xl font-bold tracking-tight text-[#FAF7F2]">
            DineDeck
          </span>
        </Link>
        {roleLabel ? (
          <Badge
            variant="outline"
            className="border-gold/35 bg-gold/15 text-[11px] font-medium text-gold capitalize"
          >
            {roleLabel}
          </Badge>
        ) : null}
      </div>

      <div className="px-5 pt-4 pb-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/80">
          Workspace Menu
        </p>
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
              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-1.5 left-0 w-1 rounded-r-full bg-gold"
                />
              ) : null}
              {renderNavIcon(item.icon, active)}
              <span className="truncate">{item.label}</span>
              {active ? (
                <span
                  aria-hidden="true"
                  className="ml-auto size-1.5 shrink-0 rounded-full bg-gold"
                />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className={UI.sidebar.footer}>
        {user ? (
          <div className={UI.sidebar.userCard}>
            <SidebarUserAvatar user={user} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-forest-foreground">
                {user.name || "DineDeck User"}
              </p>
              <p className="truncate text-xs text-forest-foreground/65">
                {user.email}
              </p>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Link
            href="/"
            onClick={onNavigate}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-9 w-full justify-start border border-forest-foreground/18 bg-forest-foreground/6 text-forest-foreground/90 hover:border-gold/45 hover:bg-forest-foreground/12 hover:text-forest-foreground"
            )}
          >
            <ArrowLeft className="size-4 text-gold" />
            Back to Home
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="h-9 w-full justify-start text-forest-foreground/72 hover:bg-terracotta/25 hover:text-forest-foreground"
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
      <aside className={UI.sidebar.aside}>{renderSidebarBody(undefined)}</aside>

      <div className={UI.sidebar.mainOffset}>
        <header className={UI.sidebar.topbar}>
          <div className="flex min-w-0 items-center gap-3">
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
                <SheetContent side="left" className={UI.sidebar.mobileSheet}>
                  <SheetHeader className="sr-only">
                    <SheetTitle>{title || "Dashboard Navigation"}</SheetTitle>
                  </SheetHeader>
                  {renderSidebarBody(() => setMobileOpen(false))}
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex min-w-0 items-center gap-2.5">
              <h1 className={UI.sidebar.topbarTitle}>{title || "Dashboard"}</h1>
            </div>
          </div>

          {user ? (
            <div className="flex shrink-0 items-center gap-2.5">
              <NotificationBell />
              <span className="hidden max-w-48 truncate text-sm font-medium text-foreground/85 sm:inline">
                {user.name || user.email}
              </span>
              {roleLabel ? (
                <Badge
                  variant="outline"
                  className="shrink-0 border-gold/45 bg-gold-soft/70 text-forest capitalize"
                >
                  {roleLabel}
                </Badge>
              ) : null}
            </div>
          ) : null}
        </header>

        <div className={UI.sidebar.contentWrap}>
          <motion.div
            key={pathname}
            initial={mounted && !reduceMotion ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className={cn("w-full max-w-none", UI.sidebar.contentInner)}
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default DashboardShell;
