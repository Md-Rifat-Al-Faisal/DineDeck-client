"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Star,
  Users,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { UI, getStatusBadgeClass } from "@/lib/ui-theme";
import { cn } from "cn";

const PROGRESS_STAGES = [
  {
    key: "confirmed",
    label: "Confirmed",
    caption: "Kitchen slot locked",
  },
  {
    key: "preparation",
    label: "Preparation",
    caption: "Sourcing & culinary prep",
  },
  {
    key: "in_progress",
    label: "In Progress",
    caption: "On-site catering service",
  },
  {
    key: "completed",
    label: "Completed",
    caption: "Ready for settlement",
  },
];

const STATUS_LABELS = {
  pending: "Pending Approval",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Rejected",
};

const PAYMENT_LABELS = {
  unpaid: "Awaiting Payment",
  pending: "Pending Verification",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

const APPROVED_QUOTATION_STATUSES = [
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildBookingQuotationHtml(booking, currentUser) {
  const shortRef = String(booking?.id || "").slice(-8).toUpperCase();
  const fullRef = String(booking?.id || "");
  const statusLabel = STATUS_LABELS[booking?.status] || booking?.status || "Approved";
  const paymentLabel =
    PAYMENT_LABELS[booking?.paymentStatus] ||
    booking?.paymentStatus ||
    "Unpaid";
  const customerName =
    booking?.customer?.name || currentUser?.name || "Valued Customer";
  const customerEmail =
    booking?.customer?.email || currentUser?.email || "—";
  const customerPhone =
    booking?.customer?.phone || currentUser?.phone || "—";

  const catererBusiness =
    booking?.manager?.businessName ||
    booking?.manager?.name ||
    "Verified Catering Partner";
  const catererManager = booking?.manager?.name || "—";
  const catererEmail = booking?.manager?.email || "—";
  const catererPhone = booking?.manager?.phone || "—";

  const packageName = booking?.packageNameSnapshot || "Catering Package";
  const categoryName = booking?.categoryNameSnapshot || "Curated Catering";
  const eventType = booking?.eventType || "Private Celebration";
  const eventDateText = formatDate(booking?.eventDate);
  const requestedAtText = formatDate(booking?.createdAt, true);
  const issuedAtText = formatDate(new Date().toISOString(), true);
  const locationText = booking?.location || "—";
  const specialNotes = booking?.specialInstructions || "";

  const guestCount = Number(booking?.guestCount || 0);
  const pricePerPerson = Number(booking?.pricePerPersonSnapshot || 0);
  const totalAmount = Number(
    booking?.totalAmount ?? pricePerPerson * guestCount
  );

  const items = Array.isArray(booking?.menuItemsSnapshot)
    ? booking.menuItemsSnapshot
    : [];

  const menuRows =
    items.length > 0
      ? items
          .map(
            (item, idx) => `
              <tr>
                <td class="num">${idx + 1}</td>
                <td class="dish">${escapeHtml(item?.name || "Included Dish")}</td>
                <td class="cat">${escapeHtml(item?.foodCategory || "Course")}</td>
                <td class="desc">${escapeHtml(item?.description || "Chef-prepared included course")}</td>
              </tr>`
          )
          .join("")
      : `
          <tr>
            <td colspan="4" class="empty">Standard package courses locked at booking confirmation.</td>
          </tr>`;

  const transactionHtml =
    booking?.payment?.transactionId
      ? `<div class="meta-line"><strong>SSLCommerz Transaction ID:</strong> ${escapeHtml(booking.payment.transactionId)}</div>`
      : "";

  const specialInstructionsHtml = specialNotes
    ? `
      <div class="notes-box">
        <div class="eyebrow">Special Instructions</div>
        <p>${escapeHtml(specialNotes)}</p>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>DineDeck Quotation #${escapeHtml(shortRef)}</title>
  <style>
    @page {
      size: A4;
      margin: 12mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 24px;
      background: #F8F5EF;
      color: #252B27;
      font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      max-width: 820px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .toolbar button {
      cursor: pointer;
      border-radius: 8px;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      border: 1px solid #C6A36A;
      background: #183D32;
      color: #F8F5EF;
    }
    .toolbar button.secondary {
      background: #FFFFFF;
      color: #183D32;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #DFD8CA;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 8px 28px rgba(24, 61, 50, 0.08);
    }
    .header {
      background: #183D32;
      color: #F8F5EF;
      padding: 28px 32px;
      border-bottom: 3px solid #C6A36A;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
    }
    .brand-eyebrow {
      font-size: 10px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #C6A36A;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .brand-title {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 28px;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.01em;
      color: #F8F5EF;
    }
    .brand-sub {
      margin: 4px 0 0;
      font-size: 13px;
      color: rgba(248, 245, 239, 0.82);
    }
    .ref-block {
      text-align: right;
    }
    .ref-code {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 20px;
      font-weight: 700;
      color: #C6A36A;
      margin: 0;
    }
    .ref-meta {
      font-size: 11px;
      color: rgba(248, 245, 239, 0.78);
      margin-top: 4px;
    }
    .status-strip {
      background: #F4EFE6;
      border-bottom: 1px solid #E5DFD3;
      padding: 12px 32px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: 12px;
    }
    .pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .pill {
      display: inline-block;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      border: 1px solid #C6A36A;
      background: #FFFFFF;
      color: #183D32;
    }
    .pill.accent {
      background: #183D32;
      color: #F8F5EF;
      border-color: #183D32;
    }
    .content {
      padding: 26px 32px 30px;
    }
    .eyebrow {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      color: #805D2D;
      margin-bottom: 6px;
    }
    .pkg-banner {
      border: 1px solid #E5DFD3;
      background: #FAF8F3;
      border-radius: 10px;
      padding: 16px 18px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }
    .pkg-title {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 21px;
      font-weight: 700;
      color: #183D32;
      margin: 2px 0 0;
    }
    .pkg-total-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #5B645E;
      text-align: right;
    }
    .pkg-total-val {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 24px;
      font-weight: 700;
      color: #183D32;
      text-align: right;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 20px;
    }
    .info-card {
      border: 1px solid #E5DFD3;
      border-radius: 10px;
      padding: 14px 16px;
      background: #FFFFFF;
    }
    .info-card h4 {
      margin: 0 0 6px;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 15px;
      color: #183D32;
    }
    .meta-line {
      font-size: 12.5px;
      color: #3D4540;
      margin-top: 3px;
      word-break: break-word;
    }
    .event-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 20px;
    }
    .event-stat {
      border: 1px solid #E5DFD3;
      background: #FAF8F3;
      border-radius: 10px;
      padding: 11px 13px;
    }
    .event-stat .val {
      font-size: 13.5px;
      font-weight: 700;
      color: #183D32;
      margin-top: 2px;
      word-break: break-word;
    }
    .notes-box {
      border: 1px solid #E5DFD3;
      background: #FAF8F3;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 20px;
    }
    .notes-box p {
      margin: 4px 0 0;
      font-size: 12.5px;
      color: #252B27;
    }
    .section-heading {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 17px;
      font-weight: 700;
      color: #183D32;
      margin: 0 0 10px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .section-heading span {
      font-family: "Segoe UI", sans-serif;
      font-size: 11px;
      font-weight: 600;
      color: #5B645E;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 22px;
      font-size: 12.5px;
    }
    thead th {
      background: #183D32;
      color: #F8F5EF;
      text-align: left;
      padding: 9px 12px;
      font-size: 10.5px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }
    tbody td {
      padding: 9px 12px;
      border-bottom: 1px solid #EAE4D8;
      vertical-align: top;
    }
    tbody tr:nth-child(even) td {
      background: #FCFBF8;
    }
    td.num {
      width: 38px;
      color: #805D2D;
      font-weight: 700;
    }
    td.dish {
      width: 28%;
      font-weight: 700;
      color: #183D32;
    }
    td.cat {
      width: 18%;
      color: #5B645E;
      font-weight: 600;
    }
    td.desc {
      color: #464F49;
    }
    td.empty {
      text-align: center;
      color: #5B645E;
      padding: 16px;
    }
    .pricing-box {
      border: 1.5px solid #C6A36A;
      background: #FAF6EC;
      border-radius: 10px;
      padding: 16px 20px;
      margin-bottom: 18px;
    }
    .price-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      padding: 5px 0;
      color: #252B27;
    }
    .price-row.total {
      margin-top: 8px;
      padding-top: 10px;
      border-top: 1px solid #D6C4A3;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 18px;
      font-weight: 700;
      color: #183D32;
    }
    .policy-note {
      border-left: 4px solid #B85C42;
      background: #F4EFE6;
      border-radius: 6px;
      padding: 12px 16px;
      font-size: 12px;
      color: #252B27;
    }
    .policy-note strong {
      color: #183D32;
    }
    .footer {
      margin-top: 20px;
      padding-top: 12px;
      border-top: 1px solid #E5DFD3;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #5B645E;
    }
    @media print {
      body {
        background: #FFFFFF;
        padding: 0;
      }
      .no-print {
        display: none !important;
      }
      .sheet {
        box-shadow: none;
        border: 1px solid #D8D0C0;
        max-width: 100%;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <button type="button" class="secondary" onclick="window.close()">Close</button>
    <button type="button" onclick="window.print()">Print / Save as PDF</button>
  </div>

  <div class="sheet">
    <header class="header">
      <div>
        <div class="brand-eyebrow">DineDeck Curated Event Dining</div>
        <h1 class="brand-title">DineDeck</h1>
        <p class="brand-sub">Approved Catering Quotation &amp; Immutable Booking Summary</p>
      </div>
      <div class="ref-block">
        <p class="ref-code">Ref #${escapeHtml(shortRef)}</p>
        <div class="ref-meta">Booking ID: ${escapeHtml(fullRef)}</div>
        <div class="ref-meta">Issued: ${escapeHtml(issuedAtText)}</div>
      </div>
    </header>

    <div class="status-strip">
      <div class="pills">
        <span class="pill accent">Status: ${escapeHtml(statusLabel)}</span>
        <span class="pill">Payment: ${escapeHtml(paymentLabel)}</span>
        <span class="pill">${escapeHtml(categoryName)}</span>
      </div>
      <div>Requested on ${escapeHtml(requestedAtText)}</div>
    </div>

    <div class="content">
      <div class="pkg-banner">
        <div>
          <div class="eyebrow">Approved Catering Menu</div>
          <h2 class="pkg-title">${escapeHtml(packageName)}</h2>
        </div>
        <div>
          <div class="pkg-total-label">Locked Fixed Total</div>
          <div class="pkg-total-val">&#2547;${escapeHtml(totalAmount.toLocaleString())}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="info-card">
          <div class="eyebrow">Customer Details</div>
          <h4>${escapeHtml(customerName)}</h4>
          <div class="meta-line"><strong>Email:</strong> ${escapeHtml(customerEmail)}</div>
          <div class="meta-line"><strong>Phone:</strong> ${escapeHtml(customerPhone)}</div>
        </div>
        <div class="info-card">
          <div class="eyebrow">Verified Caterer</div>
          <h4>${escapeHtml(catererBusiness)}</h4>
          <div class="meta-line"><strong>Manager:</strong> ${escapeHtml(catererManager)}</div>
          <div class="meta-line"><strong>Email:</strong> ${escapeHtml(catererEmail)}</div>
          <div class="meta-line"><strong>Phone:</strong> ${escapeHtml(catererPhone)}</div>
        </div>
      </div>

      <div class="event-grid">
        <div class="event-stat">
          <div class="eyebrow">Event Type</div>
          <div class="val">${escapeHtml(eventType)}</div>
        </div>
        <div class="event-stat">
          <div class="eyebrow">Event Date</div>
          <div class="val">${escapeHtml(eventDateText)}</div>
        </div>
        <div class="event-stat">
          <div class="eyebrow">Guest Count</div>
          <div class="val">${escapeHtml(guestCount.toLocaleString())} Guests</div>
        </div>
        <div class="event-stat">
          <div class="eyebrow">Event Location</div>
          <div class="val">${escapeHtml(locationText)}</div>
        </div>
      </div>

      ${specialInstructionsHtml}

      <h3 class="section-heading">
        Immutable Menu Snapshot
        <span>${items.length} ${items.length === 1 ? "Course" : "Courses"} Included</span>
      </h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Dish / Course Item</th>
            <th>Category</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          ${menuRows}
        </tbody>
      </table>

      <div class="pricing-box">
        <div class="eyebrow">Fixed Price Breakdown (Zero Negotiation)</div>
        <div class="price-row">
          <span>Locked Per-Person Rate</span>
          <strong>&#2547;${escapeHtml(pricePerPerson.toLocaleString())} / guest</strong>
        </div>
        <div class="price-row">
          <span>Confirmed Guest Count</span>
          <strong>${escapeHtml(guestCount.toLocaleString())} guests</strong>
        </div>
        <div class="price-row total">
          <span>Fixed Total (&#2547;${escapeHtml(pricePerPerson.toLocaleString())} &times; ${escapeHtml(guestCount.toLocaleString())})</span>
          <span>&#2547;${escapeHtml(totalAmount.toLocaleString())}</span>
        </div>
        ${transactionHtml}
      </div>

      <div class="policy-note">
        <strong>Pay-After-Completion &amp; Fixed-Price Policy:</strong>
        DineDeck guarantees transparent, immutable per-guest pricing locked at booking with zero price negotiation and &#2547;0 upfront advance. Full settlement of <strong>&#2547;${escapeHtml(totalAmount.toLocaleString())}</strong> is completed securely via SSLCommerz only after your catering service has been delivered and marked completed.
      </div>

      <footer class="footer">
        <span>DineDeck &mdash; Curated Catering &amp; Event Dining</span>
        <span>Official Quotation #${escapeHtml(shortRef)}</span>
      </footer>
    </div>
  </div>
</body>
</html>`;
}

function formatDate(value, withTime = false) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString(
    "en-US",
    withTime
      ? {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }
      : {
          year: "numeric",
          month: "short",
          day: "numeric",
        }
  );
}

function BookingDetailsSkeleton() {
  return (
    <div className={UI.page.dashboard}>
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-36 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-64 w-full rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

function BookingDetailsContent() {
  const params = useParams();
  const { user } = useAuth();
  const id = typeof params?.id === "string" ? params.id : "";

  const [booking, setBooking] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [reviewsError, setReviewsError] = useState(false);
  const [retryingReviews, setRetryingReviews] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const [paying, setPaying] = useState(false);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [refreshingStatus, setRefreshingStatus] = useState(false);

  const fetchDetails = useCallback(async () => {
    if (!id) return null;
    const [bookingResult, reviewsResult] = await Promise.allSettled([
      apiGet(`/api/bookings/${id}`, { auth: true }),
      apiGet("/api/reviews/mine", { auth: true }),
    ]);

    if (bookingResult.status === "rejected") {
      throw bookingResult.reason;
    }

    const bookingData = bookingResult.value?.data || null;
    if (!bookingData) {
      throw new Error("Unable to load booking details.");
    }

    if (reviewsResult.status === "fulfilled") {
      const myReviews = Array.isArray(reviewsResult.value?.data)
        ? reviewsResult.value.data
        : [];
      const matchedReview =
        myReviews.find((r) => String(r.bookingId) === String(id)) || null;
      return { bookingData, matchedReview, reviewsFailed: false };
    }

    return { bookingData, matchedReview: null, reviewsFailed: true };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load() {
      try {
        const result = await fetchDetails();
        if (!active || !result) return;
        setBooking(result.bookingData);
        if (result.reviewsFailed) {
          setExistingReview(null);
          setReviewsError(true);
        } else {
          setExistingReview(result.matchedReview);
          setReviewsError(false);
        }
        setError("");
      } catch (err) {
        if (!active) return;
        const msg = err?.message || "Unable to load booking details.";
        setError(msg);
        toast.error(msg);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [id, fetchDetails]);

  useEffect(() => {
    if (!id || !booking) return;
    const isFinished =
      booking.status === "cancelled" ||
      booking.status === "rejected" ||
      booking.paymentStatus === "refunded" ||
      (booking.status === "completed" && booking.paymentStatus === "paid");

    if (isFinished) return;

    const timer = setInterval(() => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState !== "visible"
      ) {
        return;
      }
      fetchDetails()
        .then((result) => {
          if (result?.bookingData) {
            setBooking(result.bookingData);
            if (result.reviewsFailed) {
              setReviewsError(true);
            } else {
              setExistingReview(result.matchedReview);
              setReviewsError(false);
            }
          }
        })
        .catch(() => {});
    }, 30000);

    return () => clearInterval(timer);
  }, [id, booking, fetchDetails]);

  const handleManualRefresh = async () => {
    if (refreshingStatus) return;
    setRefreshingStatus(true);
    try {
      const result = await fetchDetails();
      if (result?.bookingData) {
        setBooking(result.bookingData);
        if (result.reviewsFailed) {
          setReviewsError(true);
        } else {
          setExistingReview(result.matchedReview);
          setReviewsError(false);
        }
        toast.success("Booking progress refreshed.");
      }
    } catch (err) {
      toast.error(err?.message || "Could not refresh booking status.");
    } finally {
      setRefreshingStatus(false);
    }
  };

  const handleRetryReviews = async () => {
    if (!id || retryingReviews) return;
    setRetryingReviews(true);
    try {
      const reviewsRes = await apiGet("/api/reviews/mine", { auth: true });
      const myReviews = Array.isArray(reviewsRes?.data) ? reviewsRes.data : [];
      const matchedReview =
        myReviews.find((r) => String(r.bookingId) === String(id)) || null;
      setExistingReview(matchedReview);
      setReviewsError(false);
    } catch {
      setReviewsError(true);
      toast.error("Unable to load review status right now.");
    } finally {
      setRetryingReviews(false);
    }
  };

  const handleDownloadQuotation = () => {
    if (!booking) return;
    const printWin = window.open("", "_blank");
    if (!printWin) {
      toast.error(
        "Pop-up blocked. Please allow pop-ups to download your PDF quotation."
      );
      return;
    }

    const html = buildBookingQuotationHtml(booking, user);
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();

    setTimeout(() => {
      try {
        printWin.focus();
        printWin.print();
      } catch (err) {
        toast.error(err?.message || "Unable to trigger print dialog.");
      }
    }, 250);
  };

  if (loading) {
    return <BookingDetailsSkeleton />;
  }

  if (error || !booking) {
    return (
      <Card className={UI.card.empty}>
        <div className="mx-auto max-w-md space-y-3">
          <UtensilsCrossed className="mx-auto size-10 text-sage/70" />
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            Booking Not Found
          </h2>
          <p className="text-sm text-muted-foreground">
            {error || "We could not load this booking record."}
          </p>
          <Link
            href="/dashboard/customer/bookings"
            className={buttonVariants({ variant: "default", size: "sm" })}
          >
            <ArrowLeft className="size-4" />
            Back to My Bookings
          </Link>
        </div>
      </Card>
    );
  }

  const stageIndex = PROGRESS_STAGES.findIndex((s) => s.key === booking.status);
  const isTerminalNegative =
    booking.status === "cancelled" || booking.status === "rejected";
  const paymentStatus = booking.paymentStatus || "unpaid";
  const isRefunded = paymentStatus === "refunded";
  const isPaid = paymentStatus === "paid";
  const isPaymentPending = paymentStatus === "pending";
  const isPaymentFailed = paymentStatus === "failed";
  const canCancel = booking.status === "pending";
  const canDownloadQuotation = APPROVED_QUOTATION_STATUSES.includes(
    booking.status
  );
  const canPay =
    booking.status === "completed" &&
    !isPaid &&
    !isRefunded &&
    !isPaymentPending;
  const isCompletedAndPaid = booking.status === "completed" && isPaid;

  const progressPercent =
    !isTerminalNegative && stageIndex >= 0
      ? Math.round(((stageIndex + 1) / PROGRESS_STAGES.length) * 100)
      : 0;

  const menuItems = Array.isArray(booking.menuItemsSnapshot)
    ? booking.menuItemsSnapshot
    : [];
  const statusHistory = Array.isArray(booking.statusHistory)
    ? booking.statusHistory
    : [];

  const handleConfirmCancel = async () => {
    setCancelling(true);
    try {
      await apiPatch(
        `/api/bookings/${id}/cancel`,
        { reason: cancelReason.trim() },
        { auth: true }
      );
      toast.success("Booking request cancelled.");
      setCancelOpen(false);
      setCancelReason("");
      const refreshed = await fetchDetails();
      if (refreshed) {
        setBooking(refreshed.bookingData);
        if (refreshed.reviewsFailed) {
          setReviewsError(true);
        } else {
          setExistingReview(refreshed.matchedReview);
          setReviewsError(false);
        }
      }
    } catch (err) {
      toast.error(err?.message || "Failed to cancel booking request.");
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async () => {
    setPaying(true);
    try {
      const res = await apiPost(
        "/api/payments/initiate",
        { bookingId: id },
        { auth: true }
      );
      const gatewayUrl = res?.data?.gatewayUrl;
      if (!gatewayUrl) {
        throw new Error("Payment gateway URL was not returned.");
      }
      window.location.href = gatewayUrl;
    } catch (err) {
      toast.error(err?.message || "Failed to initiate SSLCommerz payment.");
      setPaying(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isCompletedAndPaid || reviewsError) {
      toast.error("Reviews are only available once payment is verified.");
      return;
    }
    const trimmedComment = comment.trim();
    if (trimmedComment.length < 3) {
      toast.error("Please write a comment of at least 3 characters.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await apiPost(
        "/api/reviews",
        {
          bookingId: id,
          rating,
          comment: trimmedComment,
        },
        { auth: true }
      );
      toast.success("Verified review submitted successfully!");
      setExistingReview(
        res?.data || {
          id: "submitted",
          bookingId: id,
          rating,
          comment: trimmedComment,
        }
      );
      setReviewOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className={UI.page.dashboard}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/customer/bookings"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          Back to My Bookings
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {canDownloadQuotation ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadQuotation}
              className="border-gold/55 bg-gold-soft/45 text-forest hover:border-gold hover:bg-gold-soft"
            >
              <FileText className="size-3.5 text-forest" />
              Download PDF Quotation
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={refreshingStatus}
            onClick={handleManualRefresh}
          >
            <RefreshCw
              className={cn("size-3.5", refreshingStatus && "animate-spin")}
            />
            Refresh Status
          </Button>
          {canCancel ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setCancelOpen(true)}
            >
              <XCircle className="size-4" />
              Cancel Request
            </Button>
          ) : null}

          {isCompletedAndPaid ? (
            reviewsError ? (
              <Button
                type="button"
                variant="default"
                size="sm"
                disabled
                title="Review status unavailable"
              >
                <Star className="size-4 text-gold" />
                Leave Verified Review
              </Button>
            ) : existingReview ? (
              <Badge
                variant="outline"
                className={`h-7 gap-1.5 px-3 ${UI.badge.paid}`}
              >
                <CheckCircle2 className="size-3.5" />
                Review Submitted
              </Badge>
            ) : (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => setReviewOpen(true)}
              >
                <Star className="size-4 text-gold" />
                Leave Verified Review
              </Button>
            )
          ) : null}
        </div>
      </div>

      {isRefunded ? (
        <Card className="border-status-warning/40 bg-status-warning-soft/55 shadow-2xs">
          <CardContent className="flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <RotateCcw className="size-5 text-status-warning" />
                <p className="font-heading text-lg font-semibold text-foreground">
                  Payment Refunded — Settlement Closed
                </p>
                <Badge
                  variant="outline"
                  className={getStatusBadgeClass("refunded")}
                >
                  Refunded
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                This booking&apos;s payment of ৳
                {Number(
                  booking.payment?.amount ?? booking.totalAmount ?? 0
                ).toLocaleString()}{" "}
                has been refunded. No further payment action is required.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : booking.status === "completed" && isPaymentPending ? (
        <Card className="border-status-warning/40 bg-status-warning-soft/45 shadow-2xs">
          <CardContent className="flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Clock className="size-5 text-status-warning" />
                <p className="font-heading text-lg font-semibold text-foreground">
                  Payment Verification Pending
                </p>
                <Badge
                  variant="outline"
                  className={getStatusBadgeClass("pending")}
                >
                  Pending Verification
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Your SSLCommerz transaction is awaiting gateway confirmation.
                Refresh status to check verification or reopen checkout if you
                closed the payment window early.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={refreshingStatus}
                onClick={handleManualRefresh}
              >
                <RefreshCw
                  className={cn("size-3.5", refreshingStatus && "animate-spin")}
                />
                Check Verification
              </Button>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handlePayNow}
                disabled={paying}
              >
                {paying ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Redirecting...
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4" />
                    Resume Checkout
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : canPay ? (
        <Card
          className={
            isPaymentFailed
              ? "border-status-danger/40 bg-status-danger-soft/40 shadow-2xs"
              : UI.card.highlighted
          }
        >
          <CardContent className="flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-forest">
                {isPaymentFailed ? (
                  <AlertTriangle className="size-5 text-status-danger" />
                ) : (
                  <ShieldCheck className="size-5 text-gold" />
                )}
                <p className="font-heading text-lg font-semibold text-foreground">
                  {isPaymentFailed
                    ? "Previous Payment Failed — Retry Settlement"
                    : "Event Completed — Ready for Settlement"}
                </p>
                {isPaymentFailed ? (
                  <Badge
                    variant="outline"
                    className={getStatusBadgeClass("failed")}
                  >
                    Failed
                  </Badge>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">
                {isPaymentFailed
                  ? "Your last SSLCommerz payment attempt did not complete. No charges were finalized—retry secure checkout below to settle your invoice."
                  : "Your catering service has been marked completed. Complete secure SSLCommerz checkout to settle your invoice and unlock verified reviews."}
              </p>
            </div>
            <Button
              type="button"
              variant="terracotta"
              size="lg"
              onClick={handlePayNow}
              disabled={paying}
              className="shrink-0"
            >
              {paying ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Redirecting...
                </>
              ) : (
                <>
                  <CreditCard className="size-4" />
                  Pay Now (৳{Number(booking.totalAmount || 0).toLocaleString()})
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card className={UI.card.default}>
        <CardHeader className="space-y-3 border-b border-border/70 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {booking.categoryNameSnapshot ? (
                <Badge variant="secondary" className="text-forest">
                  {booking.categoryNameSnapshot}
                </Badge>
              ) : null}
              <Badge
                variant="outline"
                className={getStatusBadgeClass(booking.status)}
              >
                {STATUS_LABELS[booking.status] || booking.status}
              </Badge>
              <Badge
                variant="outline"
                className={getStatusBadgeClass(paymentStatus, "unpaid")}
              >
                Payment: {PAYMENT_LABELS[paymentStatus] || paymentStatus}
              </Badge>
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              Booking #{booking.id.slice(-8).toUpperCase()}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <CardTitle className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
                {booking.packageNameSnapshot || "Catering Package"}
              </CardTitle>
              <CardDescription className="mt-1">
                Requested on {formatDate(booking.createdAt, true)}
              </CardDescription>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Fixed Total Amount
              </p>
              <p className="font-heading text-2xl font-bold tabular-nums text-forest">
                ৳{Number(booking.totalAmount || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          <div className="space-y-3.5 rounded-2xl border border-gold/30 bg-secondary/35 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-forest">
                  4-Stage Event Execution Timeline
                </h3>
              </div>
              {booking.status === "pending" ? (
                <Badge
                  variant="outline"
                  className="border-gold/45 bg-gold-soft text-forest"
                >
                  Awaiting Caterer Confirmation
                </Badge>
              ) : isTerminalNegative ? (
                <Badge
                  variant="outline"
                  className={getStatusBadgeClass(booking.status)}
                >
                  Booking {STATUS_LABELS[booking.status] || booking.status}
                </Badge>
              ) : (
                <span className="text-xs font-semibold tabular-nums text-forest">
                  Stage {stageIndex + 1} of {PROGRESS_STAGES.length} ·{" "}
                  {progressPercent}%
                </span>
              )}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/80">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500 ease-out",
                  isTerminalNegative
                    ? "w-full bg-destructive/45"
                    : "bg-gradient-to-r from-forest via-forest to-gold"
                )}
                style={
                  isTerminalNegative
                    ? undefined
                    : { width: `${progressPercent}%` }
                }
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PROGRESS_STAGES.map((stage, idx) => {
                const reached = !isTerminalNegative && stageIndex >= idx;
                const completedStage =
                  !isTerminalNegative &&
                  (stageIndex > idx ||
                    (stageIndex === idx && stage.key === "completed"));
                const current = !isTerminalNegative && stageIndex === idx;
                return (
                  <div
                    key={stage.key}
                    className={cn(
                      "relative flex items-start gap-3 rounded-xl border p-3.5 transition-all",
                      current
                        ? "border-gold bg-card shadow-xs ring-2 ring-gold/30"
                        : reached
                          ? "border-forest/30 bg-forest/7 text-foreground"
                          : "border-border/80 bg-card/65 text-muted-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                        completedStage
                          ? "bg-forest text-gold"
                          : current
                            ? "border border-gold bg-gold-soft text-forest"
                            : "bg-secondary text-muted-foreground"
                      )}
                    >
                      {completedStage ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <p
                          className={cn(
                            "truncate text-sm font-semibold",
                            reached ? "text-forest" : "text-muted-foreground"
                          )}
                        >
                          {stage.label}
                        </p>
                        {current ? (
                          <span className="size-2 shrink-0 rounded-full bg-gold" />
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                        {stage.key === "completed" && reached
                          ? isPaid
                            ? "Settled via SSLCommerz"
                            : isRefunded
                              ? "Payment refunded"
                              : isPaymentPending
                                ? "Payment verification pending"
                                : stage.caption
                          : stage.caption}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Event Type
              </p>
              <p className="mt-1 font-medium text-foreground">
                {booking.eventType || "—"}
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Event Date
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-foreground">
                <CalendarDays className="size-4 shrink-0 text-forest" />
                {formatDate(booking.eventDate)}
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Guest Count
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-medium tabular-nums text-foreground">
                <Users className="size-4 shrink-0 text-sage" />
                {booking.guestCount} guests (৳
                {Number(booking.pricePerPersonSnapshot || 0).toLocaleString()}
                /person)
              </p>
            </div>
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-3.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Venue / Location
              </p>
              <p className="mt-1 inline-flex max-w-full items-center gap-1.5 font-medium text-foreground">
                <MapPin className="size-4 shrink-0 text-terracotta" />
                <span className="truncate">{booking.location || "—"}</span>
              </p>
            </div>
          </div>

          {booking.specialInstructions ? (
            <div className="rounded-xl border border-border/80 bg-secondary/35 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Special Instructions
              </p>
              <p className="mt-1 break-words text-sm leading-relaxed text-foreground">
                {booking.specialInstructions}
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className={UI.card.default}>
            <CardHeader>
              <CardTitle className="font-heading text-lg">
                Immutable Menu Snapshot
              </CardTitle>
              <CardDescription>
                Locked dishes and courses guaranteed at booking creation
              </CardDescription>
            </CardHeader>
            <CardContent>
              {menuItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No embedded menu items recorded in this snapshot.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {menuItems.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="rounded-xl border border-border/80 bg-secondary/25 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-foreground">
                          {item.name}
                        </p>
                        {item.foodCategory ? (
                          <Badge
                            variant="secondary"
                            className="shrink-0 text-[11px]"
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
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className={UI.card.default}>
            <CardHeader>
              <CardTitle className="font-heading text-lg">
                Status History Timeline
              </CardTitle>
              <CardDescription>
                Complete audit trail of status transitions for this booking
              </CardDescription>
            </CardHeader>
            <CardContent>
              {statusHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No timeline events recorded yet.
                </p>
              ) : (
                <ol className="relative ml-2 space-y-5 border-l border-gold/45 pl-5">
                  {statusHistory.map((entry, idx) => (
                    <li key={`${entry.status}-${idx}`} className="relative">
                      <span className="absolute -left-[25px] top-1 flex size-2.5 rounded-full bg-forest ring-4 ring-gold-soft" />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          className={getStatusBadgeClass(entry.status)}
                        >
                          {STATUS_LABELS[entry.status] || entry.status}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3 text-gold" />
                          {formatDate(entry.timestamp, true)}
                        </span>
                      </div>
                      {entry.note ? (
                        <p className="mt-1.5 break-words text-sm text-muted-foreground">
                          {entry.note}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className={UI.card.default}>
            <CardHeader>
              <CardTitle className="font-heading text-lg">
                Caterer Information
              </CardTitle>
              <CardDescription>
                Assigned catering partner for your event
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 size-4 shrink-0 text-gold" />
                <div>
                  <p className="font-medium text-foreground">
                    {booking.manager?.businessName ||
                      booking.manager?.name ||
                      "Verified Catering Partner"}
                  </p>
                  {booking.manager?.businessName && booking.manager?.name ? (
                    <p className="text-xs text-muted-foreground">
                      Manager: {booking.manager.name}
                    </p>
                  ) : null}
                </div>
              </div>

              {booking.manager?.email ? (
                <p className="flex items-center gap-2.5 text-muted-foreground">
                  <Mail className="size-4 shrink-0 text-forest" />
                  <span className="truncate">{booking.manager.email}</span>
                </p>
              ) : null}

              {booking.manager?.phone ? (
                <p className="flex items-center gap-2.5 text-muted-foreground">
                  <Phone className="size-4 shrink-0 text-forest" />
                  <span>{booking.manager.phone}</span>
                </p>
              ) : null}
            </CardContent>
          </Card>

          {booking.payment ? (
            <Card className={UI.card.default}>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  Payment Record
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="break-all text-right font-mono text-xs font-medium text-foreground">
                    {booking.payment.transactionId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-heading font-semibold tabular-nums text-forest">
                    ৳{Number(booking.payment.amount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Status</span>
                  <Badge
                    variant="outline"
                    className={getStatusBadgeClass(
                      booking.payment.status,
                      "pending"
                    )}
                  >
                    {PAYMENT_LABELS[booking.payment.status] ||
                      booking.payment.status}
                  </Badge>
                </div>
                {booking.payment.paidAt ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">Paid At</span>
                    <span className="text-xs text-foreground">
                      {formatDate(booking.payment.paidAt, true)}
                    </span>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          {reviewsError ? (
            <Card className={UI.card.default}>
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-lg">
                  Verified Review
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    Reviews unavailable
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Review submission stays disabled until status is verified.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={retryingReviews}
                  onClick={handleRetryReviews}
                >
                  <RefreshCw
                    className={cn(
                      "size-3.5",
                      retryingReviews && "animate-spin"
                    )}
                  />
                  Retry
                </Button>
              </CardContent>
            </Card>
          ) : existingReview ? (
            <Card className={UI.card.default}>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  Your Verified Review
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={cn(
                        "size-4",
                        idx < Number(existingReview.rating || 0)
                          ? "fill-gold text-gold"
                          : "text-muted-foreground/30"
                      )}
                    />
                  ))}
                </div>
                <p className="break-words text-sm leading-relaxed text-muted-foreground">
                  {existingReview.comment}
                </p>
              </CardContent>
            </Card>
          ) : isCompletedAndPaid ? (
            <Card className={UI.card.default}>
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-lg">
                  Verified Review
                </CardTitle>
                <CardDescription>
                  Your event is completed and settled—share your experience.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setReviewOpen(true)}
                >
                  <Star className="size-4 text-gold" />
                  Leave Verified Review
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-forest">
              Cancel Booking Request?
            </DialogTitle>
            <DialogDescription>
              This pending booking request for{" "}
              <span className="font-medium text-foreground">
                {booking.packageNameSnapshot}
              </span>{" "}
              will be marked as cancelled.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="cancel-reason">Reason (Optional)</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Let the caterer know why you are cancelling..."
              disabled={cancelling}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelOpen(false)}
              disabled={cancelling}
            >
              Keep Request
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmCancel}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Confirm Cancel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={reviewOpen && isCompletedAndPaid && !reviewsError}
        onOpenChange={(open) => {
          if (!open || (isCompletedAndPaid && !reviewsError)) {
            setReviewOpen(open);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-forest">
              Leave Verified Review
            </DialogTitle>
            <DialogDescription>
              Share your experience with{" "}
              <span className="font-medium text-foreground">
                {booking.packageNameSnapshot}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRating(starValue)}
                    aria-label={`Rate ${starValue} out of 5 stars`}
                    className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Star
                      className={cn(
                        "size-7 transition-colors",
                        starValue <= rating
                          ? "fill-gold text-gold"
                          : "text-muted-foreground/35"
                      )}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-medium text-muted-foreground">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="review-comment">Your Review</Label>
              <Textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the food quality, presentation, and on-site service?"
                minLength={3}
                maxLength={1000}
                required
                disabled={submittingReview}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewOpen(false)}
                disabled={submittingReview}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submittingReview}>
                {submittingReview ? "Submitting..." : "Submit Review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function CustomerBookingDetailsPage() {
  return (
    <Suspense fallback={<BookingDetailsSkeleton />}>
      <BookingDetailsContent />
    </Suspense>
  );
}
