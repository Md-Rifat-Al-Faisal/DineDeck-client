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
import { Badge } from "@/components/ui/badge";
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

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10 max-w-2xl space-y-2">
        <Badge variant="secondary" className="mb-1">
          Dhaka Operations &amp; Partner Desk
        </Badge>
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground">
          Contact DineDeck
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          Have a question about an upcoming event booking or want to onboard
          your catering kitchen onto DineDeck? Reach out to our team below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <Card className="border-border/80 bg-card">
            <CardHeader>
              <CardTitle className="font-serif text-xl font-semibold">
                Dhaka Office
              </CardTitle>
              <CardDescription>
                Direct support for hosts and verified catering partners
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Headquarters</p>
                  <p>Road 71, Gulshan-2, Dhaka 1212, Bangladesh</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Phone</p>
                  <p>+880 1711-004820</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Email</p>
                  <p>hello@dinedeck.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-foreground">Support Hours</p>
                  <p>Saturday – Thursday, 9:00 AM – 8:00 PM BST</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/25 bg-accent/50">
            <CardContent className="space-y-2.5 pt-2">
              <div className="flex items-center gap-2 font-serif text-base font-semibold text-foreground">
                <ShieldCheck className="size-5 shrink-0 text-primary" />
                <span>Catering Partner Authorization Notice</span>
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
          <Card className="border-border/80 bg-card shadow-sm">
            <CardHeader>
              <CardTitle className="font-serif text-2xl font-semibold">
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
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-300"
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
                      setErrors((prev) => ({ ...prev, businessName: undefined }));
                    }}
                  >
                    <SelectTrigger id="inquiry-type" className="w-full">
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
                      <p className="text-xs text-destructive">{errors.email}</p>
                    ) : null}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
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
                      <p className="text-xs text-destructive">{errors.phone}</p>
                    ) : null}
                  </div>

                  {inquiryType === "partner" ? (
                    <div className="space-y-2">
                      <Label
                        htmlFor="contact-business"
                        className="inline-flex items-center gap-1.5"
                      >
                        <Building2 className="size-3.5 text-primary" />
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
                      inquiryType === "partner"
                        ? "Tell us about your catering kitchen, signature cuisines, capacity, and Dhaka service areas..."
                        : "How can our team help with your event or booking?"
                    }
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                  />
                  {errors.message ? (
                    <p className="text-xs text-destructive">{errors.message}</p>
                  ) : null}
                </div>

                <Button
                  type="submit"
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
