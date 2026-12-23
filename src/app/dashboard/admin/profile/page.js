"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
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
import { UI } from "@/lib/ui-theme";

function getInitials(name, email) {
  const source = (name || email || "AD").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function AdminProfilePage() {
  const { refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("admin");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [failedSrc, setFailedSrc] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const res = await apiGet("/api/users/me", { auth: true });
        if (!active) return;
        const profile = res?.data;
        if (profile) {
          setEmail(profile.email || "");
          setRole(profile.role || "admin");
          setName(profile.name || "");
          setPhone(profile.phone || "");
          setAddress(profile.address || "");
          setImage(profile.image || "");
        }
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load admin profile.");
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
        },
        { auth: true }
      );
      if (res?.data) {
        setName(res.data.name || trimmedName);
        setPhone(res.data.phone || "");
        setAddress(res.data.address || "");
        setImage(res.data.image || "");
      }
      await refreshUser();
      toast.success("Admin profile updated successfully.");
    } catch (err) {
      toast.error(err?.message || "Failed to update admin profile.");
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
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const trimmedImage = image.trim();
  const avatarSrc =
    trimmedImage && trimmedImage !== failedSrc ? trimmedImage : "";

  return (
    <div className={UI.page.profile}>
      <div className="space-y-1">
        <h2 className={UI.section.dashboardTitle}>Admin Profile</h2>
        <p className={UI.section.dashboardSubtitle}>
          Update your administrator display name, contact details, and avatar.
        </p>
      </div>

      <Card className={UI.card.default}>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-4">
          <div className="flex min-w-0 items-center gap-3.5">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={name || "Admin avatar"}
                onError={() => setFailedSrc(trimmedImage)}
                className="size-12 shrink-0 rounded-full border border-gold/45 object-cover shadow-2xs"
              />
            ) : (
              <span
                aria-label={name || "Admin initials"}
                className="flex size-12 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-forest font-heading text-sm font-semibold text-gold shadow-2xs"
              >
                {getInitials(name, email)}
              </span>
            )}
            <div className="min-w-0">
              <CardTitle className="truncate font-heading text-lg">
                {name || "Administrator"}
              </CardTitle>
              <CardDescription className="truncate">{email}</CardDescription>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-gold/45 bg-gold-soft/65 text-forest capitalize"
          >
            {role}
          </Badge>
        </CardHeader>

        <CardContent className="pt-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="adm-email">Email Address</Label>
                <Input
                  id="adm-email"
                  type="email"
                  value={email}
                  disabled
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="adm-name">Full Name</Label>
                <Input
                  id="adm-name"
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
                <Label htmlFor="adm-phone">Phone Number</Label>
                <Input
                  id="adm-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1711-000000"
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="adm-image">Avatar URL</Label>
                <Input
                  id="adm-image"
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  disabled={saving}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="adm-address">Office Address</Label>
              <Input
                id="adm-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Gulshan 2, Dhaka"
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
                    Save Profile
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
