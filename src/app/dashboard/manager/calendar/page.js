"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  RefreshCw,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api-client";
import { BookingDetailsDialog } from "@/components/bookings/BookingDetailsDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";
import { cn } from "cn";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const EVENT_STATUS_META = {
  confirmed: {
    label: "Confirmed",
    dotClass: "bg-status-info",
    pillClass:
      "border-status-info/35 bg-status-info-soft text-status-info",
  },
  preparation: {
    label: "Preparation",
    dotClass: "bg-gold",
    pillClass:
      "border-status-warning/35 bg-status-warning-soft text-status-warning",
  },
  in_progress: {
    label: "In Progress",
    dotClass: "bg-terracotta",
    pillClass: "border-terracotta/35 bg-terracotta/14 text-terracotta",
  },
  completed: {
    label: "Completed",
    dotClass: "bg-status-success",
    pillClass:
      "border-status-success/35 bg-status-success-soft text-status-success",
  },
};

function toDateKey(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function getTodayInfo() {
  const now = new Date();
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const day = now.getDate();
  return {
    year,
    monthIndex,
    dateKey: toDateKey(year, monthIndex, day),
  };
}

function extractEventDateKey(value) {
  if (!value) return "";
  if (typeof value === "string") {
    const plain = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (plain) {
      return `${plain[1]}-${plain[2]}-${plain[3]}`;
    }
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return toDateKey(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function formatDateKeyLong(dateKey) {
  const parts = String(dateKey || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return "Selected Date";
  }
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDateKeyShort(dateKey) {
  const parts = String(dateKey || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return dateKey;
  }
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function buildCalendarGrid(year, monthIndex) {
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const prevMonthLast = new Date(year, monthIndex, 0);
  const prevYear = prevMonthLast.getFullYear();
  const prevMonthIndex = prevMonthLast.getMonth();
  const daysInPrevMonth = prevMonthLast.getDate();

  const nextMonthFirst = new Date(year, monthIndex + 1, 1);
  const nextYear = nextMonthFirst.getFullYear();
  const nextMonthIndex = nextMonthFirst.getMonth();

  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const cells = [];

  for (let idx = 0; idx < totalCells; idx += 1) {
    if (idx < firstWeekday) {
      const day = daysInPrevMonth - firstWeekday + idx + 1;
      cells.push({
        day,
        year: prevYear,
        monthIndex: prevMonthIndex,
        inCurrentMonth: false,
        dateKey: toDateKey(prevYear, prevMonthIndex, day),
      });
    } else if (idx < firstWeekday + daysInMonth) {
      const day = idx - firstWeekday + 1;
      cells.push({
        day,
        year,
        monthIndex,
        inCurrentMonth: true,
        dateKey: toDateKey(year, monthIndex, day),
      });
    } else {
      const day = idx - (firstWeekday + daysInMonth) + 1;
      cells.push({
        day,
        year: nextYear,
        monthIndex: nextMonthIndex,
        inCurrentMonth: false,
        dateKey: toDateKey(nextYear, nextMonthIndex, day),
      });
    }
  }

  return cells;
}

export default function ManagerEventCalendarPage() {
  const today = useMemo(() => getTodayInfo(), []);
  const [viewCursor, setViewCursor] = useState({
    year: today.year,
    monthIndex: today.monthIndex,
  });
  const [selectedDateKey, setSelectedDateKey] = useState(today.dateKey);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchEvents() {
      try {
        const res = await apiGet("/api/bookings/manager?view=events", {
          auth: true,
        });
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setEvents(list);
        setError("");
      } catch (err) {
        if (!active) return;
        const msg = err?.message || "Failed to load scheduled events.";
        setError(msg);
        toast.error(msg);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchEvents();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const eventsByDate = useMemo(() => {
    const map = {};
    for (const ev of events) {
      const key = extractEventDateKey(ev?.eventDate);
      if (!key) continue;
      if (!map[key]) {
        map[key] = [];
      }
      map[key].push(ev);
    }
    return map;
  }, [events]);

  const calendarCells = useMemo(
    () => buildCalendarGrid(viewCursor.year, viewCursor.monthIndex),
    [viewCursor.year, viewCursor.monthIndex]
  );

  const monthPrefix = `${viewCursor.year}-${String(
    viewCursor.monthIndex + 1
  ).padStart(2, "0")}-`;

  const monthScheduledDates = useMemo(() => {
    return Object.keys(eventsByDate)
      .filter((key) => key.startsWith(monthPrefix))
      .sort();
  }, [eventsByDate, monthPrefix]);

  const monthEventCount = useMemo(() => {
    return monthScheduledDates.reduce(
      (sum, key) => sum + (eventsByDate[key]?.length || 0),
      0
    );
  }, [monthScheduledDates, eventsByDate]);

  const selectedDayEvents = eventsByDate[selectedDateKey] || [];
  const selectedDayGuests = selectedDayEvents.reduce(
    (sum, ev) => sum + Number(ev?.guestCount || 0),
    0
  );
  const selectedDayRevenue = selectedDayEvents.reduce(
    (sum, ev) => sum + Number(ev?.totalAmount || 0),
    0
  );

  const handlePrevMonth = () => {
    setViewCursor((prev) =>
      prev.monthIndex === 0
        ? { year: prev.year - 1, monthIndex: 11 }
        : { year: prev.year, monthIndex: prev.monthIndex - 1 }
    );
  };

  const handleNextMonth = () => {
    setViewCursor((prev) =>
      prev.monthIndex === 11
        ? { year: prev.year + 1, monthIndex: 0 }
        : { year: prev.year, monthIndex: prev.monthIndex + 1 }
    );
  };

  const handleGoToday = () => {
    const freshToday = getTodayInfo();
    setViewCursor({
      year: freshToday.year,
      monthIndex: freshToday.monthIndex,
    });
    setSelectedDateKey(freshToday.dateKey);
  };

  const handleSelectCell = (cell) => {
    setSelectedDateKey(cell.dateKey);
    if (!cell.inCurrentMonth) {
      setViewCursor({
        year: cell.year,
        monthIndex: cell.monthIndex,
      });
    }
  };

  const handleRetry = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  return (
    <div className={UI.page.dashboard}>
      <div className={UI.section.dashboardHeader}>
        <div className="space-y-1">
          <h2 className={UI.section.dashboardTitle}>Event Calendar</h2>
          <p className={UI.section.dashboardSubtitle}>
            Monthly catering schedule across confirmed, preparation, in-progress,
            and completed bookings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {Object.entries(EVENT_STATUS_META).map(([statusKey, meta]) => (
            <span
              key={statusKey}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/85 bg-card px-2.5 py-1 font-medium text-muted-foreground"
            >
              <span className={cn("size-2 rounded-full", meta.dotClass)} />
              {meta.label}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      ) : error ? (
        <Card className={UI.card.error}>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <p className="text-sm font-medium text-destructive">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRetry}
            >
              <RefreshCw className="size-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden border-gold/35 bg-card pt-0 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/30 bg-forest px-4 py-4 text-forest-foreground sm:px-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl border border-gold/35 bg-gold/15 text-gold">
                  <CalendarDays className="size-4" />
                </span>
                <div>
                  <h3 className="font-heading text-xl font-semibold tracking-tight text-forest-foreground sm:text-2xl">
                    {MONTH_NAMES[viewCursor.monthIndex]} {viewCursor.year}
                  </h3>
                  <p className="text-xs text-forest-foreground/75">
                    {monthEventCount}{" "}
                    {monthEventCount === 1
                      ? "scheduled event"
                      : "scheduled events"}{" "}
                    this month
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="border border-gold/30 bg-forest-foreground/8 text-forest-foreground hover:border-gold hover:bg-forest-foreground/16 hover:text-forest-foreground"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleGoToday}
                  className="border border-gold/35 bg-gold/18 px-3 text-xs font-semibold text-gold hover:border-gold hover:bg-gold/28 hover:text-forest-foreground"
                >
                  Today
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="border border-gold/30 bg-forest-foreground/8 text-forest-foreground hover:border-gold hover:bg-forest-foreground/16 hover:text-forest-foreground"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 border-b border-gold/25 bg-secondary/70">
              {WEEKDAYS.map((dayName) => (
                <div
                  key={dayName}
                  className="py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-forest"
                >
                  {dayName}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-px bg-border/75">
              {calendarCells.map((cell) => {
                const dayEvents = eventsByDate[cell.dateKey] || [];
                const isSelected = cell.dateKey === selectedDateKey;
                const isToday = cell.dateKey === today.dateKey;
                const hasEvents = dayEvents.length > 0;

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => handleSelectCell(cell)}
                    aria-pressed={isSelected}
                    aria-label={`${formatDateKeyLong(cell.dateKey)} (${dayEvents.length} events)`}
                    className={cn(
                      "group relative flex min-h-16 flex-col items-stretch justify-between p-1.5 text-left transition-colors focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-gold sm:min-h-24 sm:p-2 lg:min-h-28",
                      cell.inCurrentMonth
                        ? "bg-card hover:bg-secondary/50"
                        : "bg-secondary/30 text-muted-foreground/65 hover:bg-secondary/55",
                      isSelected &&
                        "z-10 bg-gold-soft/45 ring-2 ring-inset ring-forest"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors sm:size-7",
                          isSelected
                            ? "bg-forest text-gold shadow-2xs"
                            : isToday
                              ? "border border-gold bg-gold-soft font-bold text-forest"
                              : cell.inCurrentMonth
                                ? "text-foreground group-hover:text-forest"
                                : "text-muted-foreground/60"
                        )}
                      >
                        {cell.day}
                      </span>

                      {hasEvents ? (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-gold/40 bg-gold-soft/75 px-1.5 text-[10px] font-bold tabular-nums text-forest">
                          {dayEvents.length}
                        </span>
                      ) : null}
                    </div>

                    {hasEvents ? (
                      <>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1 sm:hidden">
                          {dayEvents.slice(0, 4).map((ev) => {
                            const meta =
                              EVENT_STATUS_META[ev.status] ||
                              EVENT_STATUS_META.confirmed;
                            return (
                              <span
                                key={ev.id}
                                className={cn(
                                  "size-2 rounded-full",
                                  meta.dotClass
                                )}
                              />
                            );
                          })}
                        </div>

                        <div className="mt-1.5 hidden flex-col gap-1 sm:flex">
                          {dayEvents.slice(0, 2).map((ev) => {
                            const meta =
                              EVENT_STATUS_META[ev.status] ||
                              EVENT_STATUS_META.confirmed;
                            return (
                              <span
                                key={ev.id}
                                className={cn(
                                  "flex items-center gap-1 truncate rounded-md border px-1.5 py-0.5 text-[10px] font-medium leading-tight",
                                  meta.pillClass
                                )}
                              >
                                <span
                                  className={cn(
                                    "size-1.5 shrink-0 rounded-full",
                                    meta.dotClass
                                  )}
                                />
                                <span className="truncate">
                                  {ev.packageNameSnapshot || "Event"}
                                </span>
                              </span>
                            );
                          })}
                          {dayEvents.length > 2 ? (
                            <span className="px-1 text-[10px] font-semibold text-forest/80">
                              +{dayEvents.length - 2} more
                            </span>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Card>

          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-gold/30 bg-secondary/45 px-4 py-3.5 sm:px-5">
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Selected Day Schedule
                </p>
                <h3 className="font-heading text-xl font-semibold text-forest sm:text-2xl">
                  {formatDateKeyLong(selectedDateKey)}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge
                  variant="outline"
                  className="border-gold/45 bg-card text-forest"
                >
                  {selectedDayEvents.length}{" "}
                  {selectedDayEvents.length === 1 ? "Event" : "Events"}
                </Badge>
                {selectedDayEvents.length > 0 ? (
                  <>
                    <Badge
                      variant="outline"
                      className="border-border bg-card tabular-nums text-foreground"
                    >
                      {selectedDayGuests.toLocaleString()} Guests
                    </Badge>
                    <Badge
                      variant="outline"
                      className="border-gold/45 bg-gold-soft/60 font-semibold tabular-nums text-forest"
                    >
                      ৳{selectedDayRevenue.toLocaleString()}
                    </Badge>
                  </>
                ) : null}
              </div>
            </div>

            {selectedDayEvents.length === 0 ? (
              <Card className={UI.card.empty}>
                <div className="mx-auto max-w-md space-y-3">
                  <UtensilsCrossed className="mx-auto size-9 text-sage/70" />
                  <div className="space-y-1">
                    <h4 className="font-heading text-lg font-medium text-foreground">
                      No catering events on this date
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Select any highlighted date on the calendar above to view
                      its scheduled menus, guest counts, and venue details.
                    </p>
                  </div>

                  {monthScheduledDates.length > 0 ? (
                    <div className="space-y-2 pt-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Scheduled dates in {MONTH_NAMES[viewCursor.monthIndex]}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {monthScheduledDates.slice(0, 6).map((dateKey) => (
                          <Button
                            key={dateKey}
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => setSelectedDateKey(dateKey)}
                            className="border-gold/45 bg-gold-soft/35 text-forest hover:bg-gold-soft"
                          >
                            {formatDateKeyShort(dateKey)} (
                            {eventsByDate[dateKey]?.length || 0})
                          </Button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {selectedDayEvents.map((ev) => {
                  const statusMeta =
                    EVENT_STATUS_META[ev.status] || EVENT_STATUS_META.confirmed;
                  const isPaid = ev.paymentStatus === "paid";

                  return (
                    <Card
                      key={ev.id}
                      className="border-border/85 bg-card shadow-2xs transition-colors hover:border-gold/55"
                    >
                      <CardContent className="flex h-full flex-col justify-between gap-4 pt-1">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                  variant="outline"
                                  className={getStatusBadgeClass(ev.status)}
                                >
                                  {statusMeta.label}
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className={getStatusBadgeClass(
                                    ev.paymentStatus || "unpaid",
                                    "unpaid"
                                  )}
                                >
                                  {isPaid ? "Paid" : "Unpaid"}
                                </Badge>
                                {ev.eventType ? (
                                  <Badge
                                    variant="secondary"
                                    className="text-forest"
                                  >
                                    {ev.eventType}
                                  </Badge>
                                ) : null}
                              </div>
                              <h4 className={UI.section.cardTitle}>
                                {ev.packageNameSnapshot || "Catering Package"}
                              </h4>
                            </div>

                            <p className="font-heading text-xl font-bold tabular-nums text-forest">
                              ৳{Number(ev.totalAmount || 0).toLocaleString()}
                            </p>
                          </div>

                          <div className="space-y-1.5 rounded-xl border border-border/75 bg-secondary/35 p-3 text-xs text-muted-foreground">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-foreground">
                                {ev.customer?.name || "Customer"}
                              </span>
                              <span className="inline-flex items-center gap-1 font-medium tabular-nums text-foreground">
                                <Users className="size-3.5 text-sage" />
                                {ev.guestCount} guests
                              </span>
                            </div>

                            {ev.location ? (
                              <p className="flex items-start gap-1.5 pt-0.5 text-muted-foreground">
                                <MapPin className="mt-0.5 size-3.5 shrink-0 text-terracotta" />
                                <span className="break-words">
                                  {ev.location}
                                </span>
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                          <span className="font-mono text-[11px] text-muted-foreground">
                            #{String(ev.id || "").slice(-8).toUpperCase()}
                          </span>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedEvent(ev)}
                          >
                            <Eye className="size-4" />
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      <BookingDetailsDialog
        booking={selectedEvent}
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedEvent(null);
          }
        }}
      />
    </div>
  );
}
