"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, User } from "lucide-react";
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

export default function CustomerProfilePage() {
  const { refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("customer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const res = await apiGet("/api/users/me", { auth: true });
        if (!active) return;
        const profile = res?.data;
        if (profile) {
          setEmail(profile.email || "");
          setRole(profile.role || "customer");
          setName(profile.name || "");
          setPhone(profile.phone || "");
          setAddress(profile.address || "");
          setImage(profile.image || "");
        }
      } catch (err) {
        if (!active) return;
        toast.error(err?.message || "Failed to load profile.");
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
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err?.message || "Failed to update profile.");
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

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-1">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          My Profile
        </h2>
        <p className="text-sm text-muted-foreground">
          Keep your contact information and default delivery address up to date
          for catering events.
        </p>
      </div>

      <Card className="border-border/80">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border/70 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-primary">
              {image ? (
                <span
                  aria-label={name || "Profile avatar"}
                  style={{ backgroundImage: `url("${image}")` }}
                  className="size-full bg-cover bg-center"
                />
              ) : (
                <User className="size-5" />
              )}
            </div>
            <div>
              <CardTitle className="font-serif text-lg">
                {name || "Customer Account"}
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
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email Address</Label>
              <Input
                id="profile-email"
                type="email"
                value={email}
                disabled
                readOnly
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone">Phone Number</Label>
              <Input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +880 1711-000000"
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-image">Profile Image URL</Label>
              <Input
                id="profile-image"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-address">Address</Label>
              <Textarea
                id="profile-address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Default venue or billing address in Dhaka"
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
