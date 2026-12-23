"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { apiPost } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { UI } from "@/lib/ui-theme";
import { cn } from "cn";

const INQUIRY_LABELS = {
  general: "General Support",
  partner: "Catering Manager Partner Inquiry",
};

function ContactContent() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type");

  const [selectedType, setSelectedType] = useState(null);
  const inquiryType =
    selectedType ?? (typeParam === "partner" ? "partner" : "general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");

  const validate = () => {
    const nextErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!phone.trim() || phone.trim().length < 7) {
      nextErrors.phone = "Please enter a valid contact phone number.";
    }
    if (inquiryType === "partner" && !businessName.trim()) {
      nextErrors.businessName =
        "Catering business name is required for partner inquiries.";
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = "Please enter a message of at least 10 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmittedRef("");
    if (!validate()) {
      toast.error("Please review the highlighted form fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiPost("/api/inquiries", {
        inquiryType,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        businessName: inquiryType === "partner" ? businessName.trim() : "",
        message: message.trim(),
      });

      const refId = res?.data?.id
        ? String(res.data.id).slice(-8).toUpperCase()
        : "RECORDED";
      setSubmittedRef(refId);

      toast.success(
        inquiryType === "partner"
          ? "Partner inquiry saved to DineDeck! Reference #" + refId
          : "Inquiry recorded! Reference #" + refId
      );

      setName("");
      setEmail("");
      setPhone("");
      setBusinessName("");
      setMessage("");
      setErrors({});
    } catch (err) {
      toast.error(
        err?.message || "Could not submit your inquiry right now. Please retry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isPartner = inquiryType === "partner";

  return (
    <div>
      <section className={UI.section.heroBand}>
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              <span className="h-px w-6 bg-gold" aria-hidden="true" />
              Dhaka Operations &amp; Partner Desk
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-forest-foreground sm:text-4xl lg:text-5xl">
              Contact DineDeck
            </h1>
            <p className="text-sm leading-relaxed text-forest-foreground/80 sm:text-base">
              Have a question about an upcoming event booking or want to onboard
              your catering kitchen onto DineDeck? Reach out to our team below.
            </p>
          </div>
        </div>
      </section>

      <div className={UI.page.narrowContainer}>
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Card className={UI.card.default}>
              <CardHeader>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Direct Concierge
                </p>
                <CardTitle className="font-heading text-xl font-semibold text-foreground">
                  Dhaka Studio
                </CardTitle>
                <CardDescription>
                  Support for hosts and verified catering partners
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-forest" />
                  <div>
                    <h2 className="text-sm font-medium text-foreground">
                      Headquarters
                    </h2>
                    <p>Road 71, Gulshan-2, Dhaka 1212, Bangladesh</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-forest" />
                  <div>
                    <h2 className="text-sm font-medium text-foreground">
                      Phone
                    </h2>
                    <p>+880 1711-004820</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-forest" />
                  <div>
                    <h2 className="text-sm font-medium text-foreground">
                      Email
                    </h2>
                    <p>hello@dinedeck.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-forest" />
                  <div>
                    <h2 className="text-sm font-medium text-foreground">
                      Support Hours
                    </h2>
                    <p>Saturday – Thursday, 9:00 AM – 8:00 PM BST</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={UI.card.highlighted}>
              <CardContent className="space-y-2.5 pt-4">
                <div className="flex items-center gap-2 font-heading text-base font-semibold text-forest">
                  <ShieldCheck className="size-5 shrink-0 text-forest" />
                  <h2>Catering Partner Authorization Notice</h2>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  To protect event hosts, Catering Manager accounts cannot be
                  self-registered. All catering partner accounts are authorized
                  and provisioned strictly by DineDeck Admins after business,
                  kitchen, and menu verification.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card className={UI.card.elevated}>
              <CardHeader>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Write To Us
                </p>
                <CardTitle className="font-heading text-2xl font-semibold text-foreground">
                  Send an Inquiry
                </CardTitle>
                <CardDescription>
                  Select your inquiry type and share your details below.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {submittedRef ? (
                  <div
                    role="status"
                    className={`mb-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${UI.badge.paid}`}
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                    <span>
                      Inquiry saved successfully (Reference{" "}
                      <strong className="font-mono">#{submittedRef}</strong>).
                    </span>
                  </div>
                ) : null}
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="inquiry-type">Inquiry Type</Label>
                    <Select
                      value={inquiryType}
                      onValueChange={(value) => {
                        setSelectedType(value || "general");
                        setErrors((prev) => ({
                          ...prev,
                          businessName: undefined,
                        }));
                      }}
                    >
                      <SelectTrigger id="inquiry-type" className="h-10 w-full bg-card">
                        <SelectValue>
                          {INQUIRY_LABELS[inquiryType] || INQUIRY_LABELS.general}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Support</SelectItem>
                        <SelectItem value="partner">
                          Catering Manager Partner Inquiry
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="contact-name">Full Name</Label>
                      <Input
                        id="contact-name"
                        placeholder="e.g. Tariq Rahman"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                      />
                      {errors.name ? (
                        <p className="text-xs text-destructive">{errors.name}</p>
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-email">Email Address</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                      />
                      {errors.email ? (
                        <p className="text-xs text-destructive">
                          {errors.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div
                    className={cn(
                      "grid gap-4",
                      isPartner ? "sm:grid-cols-2" : "grid-cols-1"
                    )}
                  >
                    <div className="space-y-2">
                      <Label htmlFor="contact-phone">Phone Number</Label>
                      <Input
                        id="contact-phone"
                        type="tel"
                        placeholder="+880 17XX-XXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                      />
                      {errors.phone ? (
                        <p className="text-xs text-destructive">
                          {errors.phone}
                        </p>
                      ) : null}
                    </div>

                    {isPartner ? (
                      <div className="space-y-2">
                        <Label
                          htmlFor="contact-business"
                          className="inline-flex items-center gap-1.5"
                        >
                          <Building2 className="size-3.5 text-forest" />
                          Business Name
                        </Label>
                        <Input
                          id="contact-business"
                          placeholder="e.g. Royal Dawat Catering"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          aria-invalid={Boolean(errors.businessName)}
                        />
                        {errors.businessName ? (
                          <p className="text-xs text-destructive">
                            {errors.businessName}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={5}
                      placeholder={
                        isPartner
                          ? "Tell us about your catering kitchen, signature cuisines, capacity, and Dhaka service areas..."
                          : "How can our team help with your event or booking?"
                      }
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                    />
                    {errors.message ? (
                      <p className="text-xs text-destructive">
                        {errors.message}
                      </p>
                    ) : null}
                  </div>

                  <Button
                    type="submit"
                    variant="terracotta"
                    size="lg"
                    disabled={submitting}
                    className="w-full sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        Submit Inquiry
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-64" />
          <div className="grid gap-8 lg:grid-cols-12">
            <Skeleton className="h-72 rounded-xl lg:col-span-5" />
            <Skeleton className="h-96 rounded-xl lg:col-span-7" />
          </div>
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
