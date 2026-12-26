"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UI } from "@/lib/ui-theme";
import { cn } from "cn";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Browse Menus" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const ACCOUNT_LINKS = [
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Account" },
];

export function Footer() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [newsletterEmail, setNewsletterEmail] = useState("");

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success(`Thanks! We added ${trimmed} to our menu updates list.`);
    setNewsletterEmail("");
  };

  return (
    <footer className={UI.nav.footer}>
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className={cn(UI.nav.footerContainer, "pb-24 sm:pb-16")}
      >
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-xl border border-[#C6A36A]/40 bg-[#183D32] shadow-xs">
                <svg
                  viewBox="0 0 40 40"
                  fill="none"
                  aria-hidden="true"
                  className="size-7"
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
            <p className="text-sm leading-relaxed text-forest-foreground/75">
              Fixed-price catering menus for Dhaka weddings, office events, and
              family dawats. Book your menu and pay only after your event is
              served.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="DineDeck on X"
                className={UI.nav.footerSocial}
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="size-3.5 fill-current"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="DineDeck on Instagram"
                className={UI.nav.footerSocial}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="size-3.5"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="DineDeck on Facebook"
                className={UI.nav.footerSocial}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="size-3.5"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <h3 className={UI.nav.footerHeading}>Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-forest-foreground/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={UI.nav.footerHeading}>Account</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-forest-foreground/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={UI.nav.footerHeading}>Dhaka Office</h3>
            <ul className="mt-4 space-y-3 text-sm text-forest-foreground/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>Road 71, Gulshan-2, Dhaka 1212, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-gold" />
                <span>+880 1711-004820</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-gold" />
                <span>hello@dinedeck.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className={UI.nav.footerCard}>
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                Stay Updated
              </p>
              <h3 className="font-heading text-lg font-semibold text-forest-foreground">
                Get New Menus &amp; Seasonal Offers
              </h3>
              <p className="text-xs text-forest-foreground/75 sm:text-sm">
                Hear about new Dhaka caterers, wedding menus, and festive
                specials.
              </p>
            </div>
            <form
              onSubmit={handleSubscribe}
              noValidate
              className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <Input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Newsletter email address"
                className="border-forest-foreground/20 bg-forest-foreground/10 text-forest-foreground placeholder:text-forest-foreground/55 focus-visible:border-gold focus-visible:ring-gold/30"
              />
              <Button
                type="submit"
                variant="terracotta"
                className="shrink-0"
              >
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className={UI.nav.footerBottom}>
          <p>&copy; 2026 DineDeck. All rights reserved.</p>
          <p>Made for great gatherings in Dhaka.</p>
        </div>
      </motion.div>
    </footer>
  );
}
