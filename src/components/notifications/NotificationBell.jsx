"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiGet, apiPatch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "cn";

function formatShortTime(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function NotificationBell() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated || !user) {
      return;
    }

    try {
      const res = await apiGet("/api/notifications", { auth: true });
      const nextItems = Array.isArray(res?.data?.items) ? res.data.items : [];
      const nextUnread = Number(res?.data?.unreadCount || 0);
      setItems(nextItems);
      setUnreadCount(nextUnread);
    } catch {
      // Quietly ignore transient background polling errors
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    const initialTimer = setTimeout(() => {
      loadNotifications();
    }, 0);

    const interval = setInterval(() => {
      if (
        typeof document === "undefined" ||
        document.visibilityState === "visible"
      ) {
        loadNotifications();
      }
    }, 45000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isAuthenticated, user, loadNotifications]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleSelectItem = async (item) => {
    if (!item.isRead) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      apiPatch(`/api/notifications/${item.id}/read`, {}, { auth: true }).catch(
        () => {}
      );
    }

    if (item.link) {
      router.push(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    try {
      await apiPatch("/api/notifications/read-all", {}, { auth: true });
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(err?.message || "Could not mark notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open) {
          loadNotifications();
        }
      }}
    >
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={
              unreadCount > 0
                ? `Notifications (${unreadCount} unread)`
                : "Notifications"
            }
            className="relative rounded-full"
          />
        }
      >
        <Bell className="size-4.5" />
        {unreadCount > 0 ? (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-0">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between px-3.5 py-2.5">
            <span className="font-heading text-sm font-semibold text-foreground">
              Notifications
            </span>
            {unreadCount > 0 ? (
              <button
                type="button"
                disabled={markingAll}
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline disabled:opacity-50"
              >
                <CheckCheck className="size-3.5" />
                Mark all read
              </button>
            ) : (
              <span className="text-[11px] font-normal text-muted-foreground">
                Up to date
              </span>
            )}
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="m-0" />

        {items.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-muted-foreground">
            No booking or payment notifications yet.
          </div>
        ) : (
          <div className="max-h-80 divide-y divide-border/70 overflow-y-auto">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectItem(item)}
                className={cn(
                  "flex w-full flex-col gap-1 px-3.5 py-2.5 text-left transition-colors hover:bg-secondary/60",
                  !item.isRead && "bg-primary/5"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    {item.title}
                  </span>
                  {!item.isRead ? (
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  ) : null}
                </div>
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {item.message}
                </p>
                {item.createdAt ? (
                  <span className="text-[10px] text-muted-foreground/80">
                    {formatShortTime(item.createdAt)}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
