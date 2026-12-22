"use client";

import { useEffect, useState } from "react";
import { Building2, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiGet, apiPatch } from "@/lib/api-client";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

export default function ManagerProfilePage() {
  const { refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("manager");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessImage, setBusinessImage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const res = await apiGet("/api/users/me", { auth: true });
        if (!active) return;
        const profile = res?.data;
        if (profile) {
          setEmail(profile.email || "");
          setRole(profile.role || "manager");
          setName(profile.name || "");
          setPhone(profile.phone || "");
          setAddress(profile.address || "");
          setImage(profile.image || "");
          setBusinessName(profile.businessName || "");
          setBusinessDescription(profile.businessDescription || "");
          setBusinessImage(profile.businessImage || "");
        }
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load business profile.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const res = await apiPatch(
        "/api/users/me",
        {
          name: trimmedName,
          phone: phone.trim(),
          address: address.trim(),
          image: image.trim(),
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          businessImage: businessImage.trim(),
        },
        { auth: true }
      );
      if (res?.data) {
        setName(res.data.name || trimmedName);
        setPhone(res.data.phone || "");
        setAddress(res.data.address || "");
        setImage(res.data.image || "");
        setBusinessName(res.data.businessName || "");
        setBusinessDescription(res.data.businessDescription || "");
        setBusinessImage(res.data.businessImage || "");
      }
      await refreshUser();
      toast.success("Business profile updated successfully.");
    } catch (err) {
      toast.error(err?.message || "Failed to update business profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-[32rem] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Business Profile
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage your catering brand identity, contact details, and kitchen
          address.
        </p>
      </div>

      <Card className="border-border/80">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/70 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-primary">
              {businessImage || image ? (
                <span
                  aria-label={businessName || name || "Business avatar"}
                  style={{
                    backgroundImage: `url("${businessImage || image}")`,
                  }}
                  className="size-full bg-cover bg-center"
                />
              ) : (
                <Building2 className="size-5" />
              )}
            </div>
            <div>
              <CardTitle className="font-serif text-lg">
                {businessName || name || "Catering Partner"}
              </CardTitle>
              <CardDescription>{email}</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="capitalize">
            {role}
          </Badge>
        </CardHeader>

        <CardContent className="pt-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="mgr-email">Email Address</Label>
                <Input
                  id="mgr-email"
                  type="email"
                  value={email}
                  disabled
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mgr-name">Manager Full Name</Label>
                <Input
                  id="mgr-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                  disabled={saving}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="mgr-phone">Phone Number</Label>
                <Input
                  id="mgr-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1711-000000"
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mgr-image">Personal Avatar URL</Label>
                <Input
                  id="mgr-image"
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  disabled={saving}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mgr-address">Kitchen / Office Address</Label>
              <Input
                id="mgr-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Banani Road 11, Dhaka"
                disabled={saving}
              />
            </div>

            <div className="space-y-2 border-t border-border/70 pt-4">
              <Label htmlFor="mgr-biz-name">Catering Business Name</Label>
              <Input
                id="mgr-biz-name"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Shahi Kitchen & Catering"
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mgr-biz-image">Business Logo / Banner URL</Label>
              <Input
                id="mgr-biz-image"
                type="url"
                value={businessImage}
                onChange={(e) => setBusinessImage(e.target.value)}
                placeholder="https://example.com/business-logo.jpg"
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mgr-biz-desc">Business Description</Label>
              <Textarea
                id="mgr-biz-desc"
                rows={3}
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Tell customers about your culinary specialties, kitchen hygiene standards, and service coverage..."
                disabled={saving}
              />
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save Business Profile
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
