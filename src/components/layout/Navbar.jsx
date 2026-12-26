"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { getDashboardPath, useAuth } from "@/context/AuthContext";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { UI } from "@/lib/ui-theme";
import { cn } from "cn";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Browse Menus" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function DineDeckLogoMark({ className = "size-6" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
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
  );
}

function getInitials(name, email) {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function UserAvatar({ user, sizeClass = "size-8 text-xs" }) {
  const [failedSrc, setFailedSrc] = useState("");
  const src = user?.image && user.image !== failedSrc ? user.image : "";

  if (src) {
    return (
      <img
        src={src}
        alt={user?.name || "User avatar"}
        onError={() => setFailedSrc(user.image)}
        className={cn(
          "shrink-0 rounded-full border border-border object-cover",
          sizeClass
        )}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-forest/12 font-semibold text-forest",
        sizeClass
      )}
    >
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

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useHasMounted();
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = mounted ? Boolean(prefersReducedMotion) : false;
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  const isLinkActive = (href) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname?.startsWith(`${href}/`);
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

  return (
    <header
      className={cn(
        UI.nav.shell,
        scrolled ? UI.nav.shellScrolled : UI.nav.shellTop
      )}
    >
      {mounted && !reduceMotion ? (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="pointer-events-none absolute inset-x-0 top-0 z-50 h-[2px] origin-left bg-gold motion-reduce:hidden"
        />
      ) : null}
      <div className={UI.nav.container}>
        <Link href="/" className={UI.nav.brand}>
          <span className="flex size-9 items-center justify-center rounded-xl border border-[#C6A36A]/45 bg-[#183D32] shadow-xs transition-transform duration-200 group-hover:scale-105">
            <DineDeckLogoMark className="size-6" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight text-forest">
            DineDeck
          </span>
        </Link>

        <nav aria-label="Primary navigation" className={UI.nav.links}>
          {NAV_LINKS.map((item) => {
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  UI.nav.link,
                  active ? UI.nav.linkActive : UI.nav.linkInactive
                )}
              >
                <span>{item.label}</span>
                {active ? (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 30 }
                    }
                    aria-hidden="true"
                    className="absolute inset-x-2.5 -bottom-[13px] h-0.5 rounded-full bg-gold lg:inset-x-3.5"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-2.5">
          {loading ? (
            <Skeleton className="h-9 w-28 rounded-full lg:w-32" />
          ) : isAuthenticated && user ? (
            <>
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="ghost" className={UI.nav.userTrigger} />
                  }
                >
                  <UserAvatar user={user} sizeClass="size-7 text-xs" />
                  <span className="max-w-20 truncate text-sm font-medium text-foreground lg:max-w-28">
                    {user.name || user.email}
                  </span>
                  <Badge
                    variant="secondary"
                    className="hidden capitalize lg:inline-flex"
                  >
                    {user.role}
                  </Badge>
                  <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
                      <span className="truncate text-sm font-medium text-foreground">
                        {user.name || "DineDeck User"}
                      </span>
                      <span className="truncate text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push(getDashboardPath(user.role))}
                  >
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      router.push(`${getDashboardPath(user.role)}/profile`)
                    }
                  >
                    <User className="size-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={handleSignOut}
                  >
                    <LogOut className="size-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className={buttonVariants({
                  variant: "terracotta",
                  size: "sm",
                })}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {!loading && isAuthenticated && user ? <NotificationBell /> : null}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon-sm" aria-label="Open menu" />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-background">
              <SheetHeader className="border-b border-border pb-4 text-left">
                <SheetTitle className="flex items-center gap-2.5 font-heading text-xl font-bold tracking-tight text-forest">
                  <span className="flex size-8 items-center justify-center rounded-lg border border-[#C6A36A]/45 bg-[#183D32]">
                    <DineDeckLogoMark className="size-5" />
                  </span>
                  DineDeck
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-1 px-4 py-3">
                {NAV_LINKS.map((item) => {
                  const active = isLinkActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        UI.nav.mobileLink,
                        active
                          ? "border-l-2 border-gold bg-secondary/80 text-forest"
                          : "text-muted-foreground hover:bg-secondary/50 hover:text-forest"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-auto border-t border-border p-4">
                {loading ? (
                  <Skeleton className="h-10 w-full rounded-lg" />
                ) : isAuthenticated && user ? (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <UserAvatar user={user} sizeClass="size-8 text-xs" />
                        <span className="truncate text-sm font-medium text-foreground">
                          {user.name || user.email}
                        </span>
                      </div>
                      <Badge variant="secondary" className="shrink-0 capitalize">
                        {user.role}
                      </Badge>
                    </div>
                    <Link
                      href={getDashboardPath(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({
                        variant: "default",
                        size: "default",
                        className: "w-full",
                      })}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href={`${getDashboardPath(user.role)}/profile`}
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({
                        variant: "outline",
                        size: "default",
                        className: "w-full",
                      })}
                    >
                      Profile
                    </Link>
                    <Button
                      variant="outline"
                      onClick={handleSignOut}
                      className="w-full"
                    >
                      <LogOut className="size-4" />
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({
                        variant: "outline",
                        size: "default",
                        className: "w-full",
                      })}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({
                        variant: "terracotta",
                        size: "default",
                        className: "w-full",
                      })}
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
