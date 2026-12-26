"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  Quote,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { PackageCard } from "@/components/packages/PackageCard";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { UI } from "@/lib/ui-theme";
import { cn } from "cn";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1742281257707-0c7f7e5ca9c6?auto=format&fit=crop&w=1400&q=85";

const MARQUEE_TEXT =
  "ZERO UPFRONT PAYMENT • KACCHI & SHAHI WEDDINGS • FIXED PER-GUEST PRICING • CORPORATE LUNCHES • VERIFIED DHAKA CATERERS • PAY AFTER SERVICE VIA SSLCOMMERZ";

const WORKFLOW_STEPS = [
  {
    step: "01",
    shortLabel: "Book",
    title: "Pick a Set Menu",
    description:
      "Choose a set menu with clear per-guest pricing, pick your date, and lock in your dishes.",
    detail:
      "Your chosen dishes and per-guest rate are saved immediately so nothing changes later.",
    icon: UtensilsCrossed,
  },
  {
    step: "02",
    shortLabel: "Confirm & Cook",
    title: "Confirmed & Prepared",
    description:
      "Your caterer accepts the booking and prepares fresh food for your guest count.",
    detail:
      "Follow live kitchen updates from Confirmed to Cooking right from your dashboard.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    shortLabel: "Served",
    title: "Event Served",
    description:
      "The catering team delivers and serves your meal on time for all your guests.",
    detail:
      "Enjoy your celebration with family, friends, or colleagues while the kitchen handles everything.",
    icon: ClipboardCheck,
  },
  {
    step: "04",
    shortLabel: "Pay Online",
    title: "Pay via SSLCommerz",
    description:
      "Pay securely online through SSLCommerz only after your event is finished.",
    detail:
      "Zero advance payment needed—you settle the bill once your event is marked completed.",
    icon: CreditCard,
  },
];

const FAQ_ITEMS = [
  {
    question: "How does fixed per-person pricing work?",
    answer:
      "Every menu lists a clear per-guest rate in Taka. Your total is simply the per-person price multiplied by your guest count, with no hidden service surcharges or last-minute rate changes.",
  },
  {
    question: "Do I really pay only after the event via SSLCommerz?",
    answer:
      "Yes. You pay ৳0 upfront when submitting or confirming a booking. Once your event is served and marked completed, you can settle the full amount securely online through SSLCommerz.",
  },
  {
    question: "What are the minimum guest counts for packages?",
    answer:
      "Each set menu displays its minimum guest requirement right on the package card—typically starting from 20 to 50 guests depending on the caterer and dish selection.",
  },
  {
    question: "Can I cancel a pending booking request?",
    answer:
      "Yes. While your booking is still pending caterer confirmation, you can cancel it directly from your customer dashboard without any cancellation fee.",
  },
  {
    question: "How do I know the host reviews are genuine?",
    answer:
      "Only hosts who have completed an event and settled payment through DineDeck are eligible to submit a rating and review for that booking.",
  },
];

const TRUST_HIGHLIGHTS = [
  {
    title: "Verified Catering Partners",
    description:
      "Every caterer is vetted and approved by our team before listing on DineDeck, backed by verified reviews from real completed events.",
    icon: Award,
  },
  {
    title: "Flexible Catering Packages",
    description:
      "Choose from curated fixed-menu packages for weddings, corporate lunches, birthdays, and family gatherings, scaled flexibly to your guest count.",
    icon: UtensilsCrossed,
  },
  {
    title: "Transparent Pricing",
    description:
      "Clear fixed per-guest rates are locked in an immutable menu snapshot at booking—with zero hidden service fees or last-minute price changes.",
    icon: ShieldCheck,
  },
  {
    title: "Easy Booking Management",
    description:
      "Reserve in minutes, follow live 4-stage kitchen updates from confirmation to service, and download official PDF quotations from your dashboard.",
    icon: CalendarCheck,
  },
  {
    title: "Secure Online Payments",
    description:
      "Book with ৳0 upfront and settle your invoice securely online via SSLCommerz only after your catering service is completed.",
    icon: CreditCard,
  },
];

const subscribeNoop = () => () => {};

function useHasMounted() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

function HeroSpotlightCta({ mounted, reduceMotion }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [hovered, setHovered] = useState(false);

  const spotlightBg = useMotionTemplate`radial-gradient(130px circle at ${mouseX}px ${mouseY}px, rgba(198, 163, 106, 0.42), transparent 75%)`;

  const handleMouseMove = (e) => {
    if (!mounted || reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <div className="relative inline-flex overflow-hidden rounded-xl p-[1.5px] shadow-lg">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-120%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_220deg,#C6A36A_300deg,#F8F5EF_330deg,#C6A36A_360deg)] animate-spin-border motion-reduce:animate-none"
      />
      <Link
        href="/packages"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={buttonVariants({
          variant: "terracotta",
          size: "lg",
          className: cn(
            UI.button.heroCta,
            "relative z-10 overflow-hidden rounded-[10.5px]"
          ),
        })}
      >
        {mounted && !reduceMotion ? (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200 motion-reduce:hidden"
            style={{ background: spotlightBg, opacity: hovered ? 1 : 0 }}
          />
        ) : null}
        <span className="relative z-10 inline-flex items-center gap-2">
          <span>Browse Menus</span>
          <ArrowRight className="size-4" />
        </span>
      </Link>
    </div>
  );
}

const STICKY_TOP_CLASSES = [
  "lg:top-24",
  "lg:top-28",
  "lg:top-32",
  "lg:top-36",
];

function StickyStepCard({ item, index, mounted, reduceMotion }) {
  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    reduceMotion ? [1, 1, 1] : [1, 1, 0.96]
  );
  const Icon = item.icon;

  return (
    <div
      ref={cardRef}
      className={cn(
        "lg:sticky",
        STICKY_TOP_CLASSES[index] || "lg:top-24"
      )}
    >
      <motion.div
        style={mounted && !reduceMotion ? { scale } : undefined}
        className="rounded-2xl border border-border/80 bg-card p-6 shadow-[0_12px_36px_-12px_rgba(24,61,50,0.16)] sm:p-8"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-forest text-gold shadow-xs">
              <Icon className="size-5" />
            </span>
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-text">
                Step {item.step} &middot; {item.shortLabel}
              </p>
              <h3 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                {item.title}
              </h3>
              <p className="max-w-2xl text-sm leading-relaxed text-foreground/85 sm:text-base">
                {item.description}
              </p>
              <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {item.detail}
              </p>
            </div>
          </div>
          <span className="font-heading text-3xl font-semibold tabular-nums text-gold-text sm:text-4xl">
            {item.step}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

function BentoCategoryCard({ category, index, isLarge, reduceMotion }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.48,
        delay: reduceMotion ? 0 : Math.min(index * 0.07, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        isLarge ? "sm:col-span-1 lg:col-span-3" : "sm:col-span-1 lg:col-span-2"
      )}
    >
      <Link
        href={`/packages?category=${encodeURIComponent(category.slug)}`}
        className="group relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-2xl border border-border/80 bg-forest shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lg sm:min-h-[280px]"
      >
        {category.image && !imgError ? (
          <img
            src={category.image}
            alt={category.name}
            onError={() => setImgError(true)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-forest text-forest-foreground/30">
            <UtensilsCrossed className="size-10" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/45 to-forest/10 transition-opacity duration-300 group-hover:from-forest/90"
        />
        <div className="relative z-10 space-y-1.5 p-6 text-forest-foreground">
          <span className="inline-flex items-center gap-1 bg-[#183D32]/80 text-[#C6A36A] border border-[#C6A36A]/30 font-semibold px-2.5 py-0.5 rounded-full text-[10px] tracking-widest uppercase shadow-sm backdrop-blur-[4px] mb-2">
            <Sparkles className="size-2.5 shrink-0" aria-hidden="true" />
            Occasion
          </span>
          <div className="flex items-center justify-between gap-3">
            <h3
              className={cn(
                "font-heading font-semibold tracking-tight text-forest-foreground transition-transform duration-300 group-hover:translate-x-1",
                isLarge ? "text-2xl sm:text-[1.65rem]" : "text-xl"
              )}
            >
              {category.name}
            </h3>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-forest/60 text-gold transition-transform duration-200 group-hover:translate-x-1">
              <ArrowRight className="size-4" />
            </span>
          </div>
          <p className="max-w-lg text-xs leading-relaxed text-forest-foreground/80 line-clamp-2 sm:text-sm">
            {category.description}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const mounted = useHasMounted();
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = mounted ? Boolean(prefersReducedMotion) : false;
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [0, 24]
  );
  const floatingCardY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [0, -28]
  );

  const [categories, setCategories] = useState([]);
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const [finderCategory, setFinderCategory] = useState("all");
  const [finderSearch, setFinderSearch] = useState("");

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [categoriesRes, packagesRes, reviewsRes] = await Promise.all([
        apiGet("/api/categories"),
        apiGet("/api/packages?featured=true&limit=4"),
        apiGet("/api/reviews/featured?limit=6").catch(() => ({ data: [] })),
      ]);
      setCategories(Array.isArray(categoriesRes?.data) ? categoriesRes.data : []);
      setFeaturedPackages(
        Array.isArray(packagesRes?.data) ? packagesRes.data.slice(0, 4) : []
      );
      setTestimonials(Array.isArray(reviewsRes?.data) ? reviewsRes.data : []);
    } catch (err) {
      setError(err?.message || "Unable to load catering menus right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      apiGet("/api/categories"),
      apiGet("/api/packages?featured=true&limit=4"),
      apiGet("/api/reviews/featured?limit=6").catch(() => ({ data: [] })),
    ])
      .then(([categoriesRes, packagesRes, reviewsRes]) => {
        if (!active) return;
        setCategories(
          Array.isArray(categoriesRes?.data) ? categoriesRes.data : []
        );
        setFeaturedPackages(
          Array.isArray(packagesRes?.data) ? packagesRes.data.slice(0, 4) : []
        );
        setTestimonials(Array.isArray(reviewsRes?.data) ? reviewsRes.data : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Unable to load catering menus right now.");
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleQuickFind = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (finderCategory && finderCategory !== "all") {
      params.set("category", finderCategory);
    }
    if (finderSearch.trim()) {
      params.set("search", finderSearch.trim());
    }
    const qs = params.toString();
    router.push(qs ? `/packages?${qs}` : "/packages");
  };

  const selectedFinderLabel =
    finderCategory === "all"
      ? "All Occasions"
      : categories.find((c) => c.slug === finderCategory)?.name || finderCategory;

  const displayedCategories = categories.slice(0, 5);

  return (
    <div className="flex flex-col">
      <section ref={heroRef} className={UI.hero.wrapper}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(198,163,106,0.14),transparent_52%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold"
              >
                <span className="h-px w-8 bg-gold" aria-hidden="true" />
                Dhaka Event Catering
              </motion.p>

              <h1 className={UI.hero.title}>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={reduceMotion ? false : { y: "105%" }}
                    animate={{ y: "0%" }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.7,
                      delay: reduceMotion ? 0 : 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="block"
                  >
                    Great food for your big day,
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={reduceMotion ? false : { y: "105%" }}
                    animate={{ y: "0%" }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.7,
                      delay: reduceMotion ? 0 : 0.17,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn("block", UI.hero.highlight)}
                  >
                    with zero upfront risk.
                  </motion.span>
                </span>
              </h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.16 }}
                className={UI.hero.subtitle}
              >
                Pick a set menu, choose your guest count, and pay only after
                your event is served.
              </motion.p>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.24 }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <HeroSpotlightCta
                  mounted={mounted}
                  reduceMotion={reduceMotion}
                />
                <Link
                  href="/contact?type=partner"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "h-11 border-gold/45 bg-transparent px-6 text-forest-foreground hover:border-gold hover:bg-forest-foreground/10 hover:text-forest-foreground",
                  })}
                >
                  Join as a Caterer
                </Link>
              </motion.div>

              <motion.form
                onSubmit={handleQuickFind}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: reduceMotion ? 0 : 0.3 }}
                className="mt-2 rounded-2xl border border-gold/30 bg-background p-2.5 text-foreground shadow-xl"
              >
                <div className="grid gap-2 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <Select
                      value={finderCategory}
                      onValueChange={setFinderCategory}
                    >
                      <SelectTrigger
                        aria-label="Filter by occasion"
                        className="h-10 w-full border-border/80 bg-card text-foreground"
                      >
                        <SelectValue>{selectedFinderLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Occasions</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem
                            key={cat.id || cat.slug}
                            value={cat.slug}
                          >
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="relative sm:col-span-5">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="text"
                      value={finderSearch}
                      onChange={(e) => setFinderSearch(e.target.value)}
                      placeholder="Search kacchi, buffet, BBQ..."
                      aria-label="Search catering packages"
                      className="h-10 border-border/80 bg-card pl-9 text-foreground"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <Button
                      type="submit"
                      variant="default"
                      className="h-10 w-full"
                    >
                      Find Menus
                    </Button>
                  </div>
                </div>
              </motion.form>

              <div className={UI.hero.statsGrid}>
                <div>
                  <p className={UI.hero.statValue}>৳0 Upfront</p>
                  <p className={UI.hero.statLabel}>Pay After Your Event</p>
                </div>
                <div>
                  <p className={UI.hero.statValue}>Fixed Price</p>
                  <p className={UI.hero.statLabel}>Clear Per-Guest Rates</p>
                </div>
                <div>
                  <p className={UI.hero.statValue}>Live Updates</p>
                  <p className={UI.hero.statLabel}>Track Kitchen Progress</p>
                </div>
              </div>
            </div>

            <div className="relative lg:col-span-5">
              <motion.div
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, x: 48, clipPath: "inset(0 0 0 100%)" }
                }
                animate={{ opacity: 1, x: 0, clipPath: "inset(0 0 0 0%)" }}
                transition={{
                  duration: reduceMotion ? 0 : 0.85,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={
                  mounted && !reduceMotion ? { y: heroImageY } : undefined
                }
                className={UI.hero.mediaFrame}
              >
                <div className="aspect-[4/5] w-full sm:aspect-[4/3] lg:aspect-[4/5]">
                  <img
                    src={HERO_IMAGE}
                    alt="Traditional South Asian festive banquet spread prepared for a Dhaka gathering"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className={UI.hero.mediaOverlay}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Pay After Event
                  </p>
                  <p className="mt-1 font-heading text-base font-semibold text-forest-foreground">
                    Pay online only after your guests are served
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.35 }}
                style={
                  mounted && !reduceMotion ? { y: floatingCardY } : undefined
                }
                className="absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-gold/50 bg-forest/92 px-3.5 py-2 text-xs font-semibold text-forest-foreground shadow-lg backdrop-blur-md"
              >
                <ShieldCheck className="size-4 text-gold" />
                <span>৳0 paid upfront</span>
              </motion.div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 z-20 flex size-24 select-none items-center justify-center rounded-full border border-gold/50 bg-forest/95 shadow-xl backdrop-blur-md sm:-top-5 sm:-right-5 sm:size-28"
              >
                <svg
                  viewBox="0 0 120 120"
                  className="size-full p-1 animate-spin-slow motion-reduce:animate-none"
                >
                  <defs>
                    <path
                      id="culinary-stamp-circle"
                      d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                    />
                  </defs>
                  <text
                    fill="#C6A36A"
                    fontSize="9.2"
                    fontWeight="600"
                    letterSpacing="2.3"
                  >
                    <textPath href="#culinary-stamp-circle" startOffset="0%">
                      PAY AFTER EVENT • DHAKA CATERING •
                    </textPath>
                  </text>
                </svg>
                <UtensilsCrossed className="absolute size-5 text-gold" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="flex h-11 items-center border-y border-[#C6A36A]/25 bg-[#122E26]">
        <div className="marquee-mask w-full overflow-hidden">
          <div className="flex w-max items-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C6A36A] [animation-duration:28s] animate-marquee-left motion-reduce:mx-auto motion-reduce:animate-none">
            <span className="inline-flex shrink-0 items-center gap-4 whitespace-nowrap pr-4">
              <span>{MARQUEE_TEXT}</span>
              <span aria-hidden="true" className="text-[#C6A36A]/70">
                ✦
              </span>
            </span>
            <span
              aria-hidden="true"
              className="inline-flex shrink-0 items-center gap-4 whitespace-nowrap pr-4 motion-reduce:hidden"
            >
              <span>{MARQUEE_TEXT}</span>
              <span className="text-[#C6A36A]/70">✦</span>
            </span>
          </div>
        </div>
      </div>

      <section className={UI.section.default}>
        <div className={UI.section.header}>
          <div className="space-y-2">
            <p className={UI.section.eyebrow}>
              <span className="h-px w-6 bg-gold" aria-hidden="true" />
              For Every Gathering
            </p>
            <h2 className={UI.section.title}>Pick Your Occasion</h2>
          </div>
          <Link
            href="/packages"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <span>See All Menus</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <motion.div
          initial={reduceMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 h-px w-full origin-left bg-[#C6A36A]/40"
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton
                key={idx}
                className={cn(
                  "h-[270px] w-full rounded-2xl",
                  idx < 2 ? "lg:col-span-3" : "lg:col-span-2"
                )}
              />
            ))}
          </div>
        ) : error ? (
          <Card className={UI.card.empty}>
            <div className="mx-auto max-w-md space-y-3">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" size="sm" onClick={loadHomeData}>
                <RefreshCw className="size-4" />
                Retry Loading
              </Button>
            </div>
          </Card>
        ) : displayedCategories.length === 0 ? (
          <Card className={UI.card.empty}>
            <p className="text-sm text-muted-foreground">
              Occasion menus are being updated. Check back soon.
            </p>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {displayedCategories.map((category, index) => (
              <BentoCategoryCard
                key={category.id || category.slug}
                category={category}
                index={index}
                isLarge={index < 2}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        )}
      </section>

      <section className={UI.section.mutedBand}>
        <div className={UI.section.default}>
          <div className={UI.section.header}>
            <div className="space-y-2">
              <p className={UI.section.eyebrow}>
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                Ready to Book
              </p>
              <h2 className={UI.section.title}>Popular Menus</h2>
            </div>
            <Link
              href="/packages"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <span>See All Menus</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <motion.div
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8 h-px w-full origin-left bg-[#C6A36A]/40"
          />

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Card key={idx} className="overflow-hidden pt-0">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <CardContent className="space-y-3 pt-4">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full rounded-lg" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : error ? (
            <Card className={UI.card.empty}>
              <div className="mx-auto max-w-md space-y-3">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button variant="outline" size="sm" onClick={loadHomeData}>
                  <RefreshCw className="size-4" />
                  Retry Loading
                </Button>
              </div>
            </Card>
          ) : featuredPackages.length === 0 ? (
            <Card className={UI.card.empty}>
              <div className="mx-auto max-w-md space-y-3">
                <p className="font-heading text-lg font-medium text-foreground">
                  No featured menus right now
                </p>
                <p className="text-sm text-muted-foreground">
                  Browse our full menu list to see set packages from trusted
                  Dhaka caterers.
                </p>
                <Link
                  href="/packages"
                  className={buttonVariants({ variant: "default", size: "sm" })}
                >
                  Browse Menus
                </Link>
              </div>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredPackages.map((pkg, index) => (
                <motion.div
                  key={pkg.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.24),
                  }}
                >
                  <PackageCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-b border-border/80 bg-background">
        <div className={UI.section.default}>
          <div className={UI.section.intro}>
            <p className={UI.section.eyebrow}>
              <span className="h-px w-6 bg-gold" aria-hidden="true" />
              Simple &amp; Safe
            </p>
            <h2 className={UI.section.title}>How Payment Works</h2>
            <p className={UI.section.subtitle}>
              Four easy steps from picking your menu to paying after your event.
            </p>
            <motion.div
              initial={reduceMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 h-px w-full origin-left bg-[#C6A36A]/40"
            />
          </div>

          <div className="space-y-5 lg:space-y-6">
            {WORKFLOW_STEPS.map((item, index) => (
              <StickyStepCard
                key={item.step}
                item={item}
                index={index}
                mounted={mounted}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        </div>
      </section>

      <section className={UI.section.mutedBand}>
        <div className={UI.section.default}>
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
              <p className={UI.section.eyebrow}>
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                Built for Peace of Mind
              </p>
              <h2 className={UI.section.title}>Why Hosts Trust DineDeck</h2>
              <motion.div
                initial={reduceMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-px w-24 origin-left bg-[#C6A36A]/60"
              />
              <p className={UI.section.subtitle}>
                No confusing quotes, no surprise price changes, and no pressure
                to pay before your guests eat.
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className={buttonVariants({ variant: "outline", size: "default" })}
                >
                  <span>About DineDeck</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
              {TRUST_HIGHLIGHTS.map((item, index) => {
                const Icon = item.icon;
                const isWide =
                  TRUST_HIGHLIGHTS.length % 2 === 1 &&
                  index === TRUST_HIGHLIGHTS.length - 1;
                return (
                  <motion.div
                    key={item.title}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: reduceMotion ? 0 : index * 0.06,
                    }}
                    className={cn(isWide && "sm:col-span-2")}
                  >
                    <Card className="h-full border-border/80 bg-card shadow-xs">
                      <CardContent className="space-y-3 pt-5">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-forest/10 text-forest">
                          <Icon className="size-5" />
                        </div>
                        <h3 className="font-heading text-lg font-semibold text-foreground">
                          {item.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {!loading && testimonials.length > 0 ? (
        <section className={UI.section.compactTop}>
          <div className={UI.section.header}>
            <div className="space-y-2">
              <p className={UI.section.eyebrow}>
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                Real Event Feedback
              </p>
              <h2 className={UI.section.title}>What Hosts Say</h2>
            </div>
            <Badge
              variant="outline"
              className="w-fit border-gold/40 bg-gold-soft/50 text-forest"
            >
              Verified Events
            </Badge>
          </div>
          <motion.div
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8 h-px w-full origin-left bg-[#C6A36A]/40"
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((review, index) => (
              <motion.div
                key={review.id}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.24),
                }}
              >
                <Card className="flex h-full flex-col justify-between border-border/80 bg-card shadow-xs">
                  <CardContent className="flex h-full flex-col justify-between gap-4 pt-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={cn(
                                "size-4",
                                starIdx < Number(review.rating || 0)
                                  ? "fill-gold text-gold"
                                  : "text-muted-foreground/30"
                              )}
                            />
                          ))}
                        </div>
                        <Quote className="size-4 text-gold/60" />
                      </div>
                      <p className="text-sm leading-relaxed text-foreground">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </div>

                    <div className="space-y-1 border-t border-border/70 pt-3">
                      <p className="text-sm font-semibold text-foreground">
                        {review.customer?.name || "Verified Event Host"}
                      </p>
                      {review.packageNameSnapshot ? (
                        review.packageId ? (
                          <Link
                            href={`/packages/${review.packageId}`}
                            className="inline-block text-xs font-medium text-forest hover:underline"
                          >
                            Booked: {review.packageNameSnapshot}
                          </Link>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            Booked: {review.packageNameSnapshot}
                          </p>
                        )
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      ) : null}

      <section className={UI.section.mutedBand}>
        <div className={UI.section.default}>
          <div className="mx-auto max-w-3xl">
            <div className={UI.section.intro}>
              <p className={UI.section.eyebrow}>
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                Good to Know
              </p>
              <h2 className={UI.section.title}>Common Questions</h2>
              <p className={UI.section.subtitle}>
                Clear answers on pricing, guest counts, and paying after your event.
              </p>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.question}
                    className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-colors"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="font-heading text-base font-semibold text-foreground sm:text-lg">
                        {item.question}
                      </span>
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                          isOpen
                            ? "border-[#183D32] bg-[#183D32] text-[#F8F5EF]"
                            : "border-[#183D32]/30 bg-transparent text-[#183D32]"
                        )}
                      >
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: reduceMotion ? 0 : 0.25 }}
                          className="flex items-center justify-center"
                        >
                          <ChevronDown className="size-4" />
                        </motion.span>
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          key="faq-content"
                          initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                          transition={{
                            duration: reduceMotion ? 0 : 0.28,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <p className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">
                            {item.answer}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className={UI.section.default}>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className={UI.hero.ctaBanner}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-gold/10 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                <span className="h-px w-6 bg-gold" aria-hidden="true" />
                For Caterers
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-tight text-forest-foreground sm:text-4xl">
                Grow Your Catering Business With DineDeck
              </h2>
              <p className="text-sm leading-relaxed text-forest-foreground/80 sm:text-base">
                List your set menus, manage bookings in one place, and get paid
                smoothly online after every event.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/contact?type=partner"
                className={buttonVariants({
                  variant: "terracotta",
                  size: "lg",
                  className: UI.button.heroCta,
                })}
              >
                <span>Join as a Caterer</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/about"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-11 border-gold/45 bg-transparent px-6 text-forest-foreground hover:border-gold hover:bg-forest-foreground/10 hover:text-forest-foreground",
                })}
              >
                How We Work
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
