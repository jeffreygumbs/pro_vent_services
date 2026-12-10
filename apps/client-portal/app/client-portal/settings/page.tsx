"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import type { Address } from "@/lib/portal/store";

type Profile = {
  email: string;
  name: string;
  company: string;
  phone?: string;
  address?: Address;
  type?: "individual" | "company";
};

export default function SettingsPage() {
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/client/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setProfile(data);
      })
      .catch(() => setProfile(null));
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/client/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          company: profile.company,
          phone: profile.phone,
          type: profile.type,
          address: profile.address,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setSaved(true);
      }
    } finally {
      setSaving(false);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  if (!profile) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mx-auto max-w-2xl space-y-6"
    >
      <form onSubmit={onSubmit} className="space-y-6">
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-xl">Account Settings</CardTitle>
            <CardDescription>Update your contact and notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={profile.email} readOnly />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={profile.phone || ""}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={profile.company || ""}
                onChange={(e) => setProfile({ ...profile, company: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label>Client Type</Label>
              <Select
                value={profile.type || "individual"}
                onValueChange={(value: "individual" | "company") =>
                  setProfile({ ...profile, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="company">Company</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : saved ? (
                "Saved"
              ) : (
                "Save changes"
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-xl">Service Address</CardTitle>
            <CardDescription>The address on file for your account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="street">Street</Label>
              <Input
                id="street"
                value={profile.address?.street || ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    address: { ...(profile.address || {} as Address), street: e.target.value },
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="street2">Address Line 2</Label>
              <Input
                id="street2"
                value={profile.address?.street2 || ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    address: { ...(profile.address || {} as Address), street2: e.target.value },
                  })
                }
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={profile.address?.city || ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      address: { ...(profile.address || {} as Address), city: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="province">Province</Label>
                <Input
                  id="province"
                  value={profile.address?.province || ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      address: { ...(profile.address || {} as Address), province: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  value={profile.address?.postalCode || ""}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      address: { ...(profile.address || {} as Address), postalCode: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={profile.address?.country || "Canada"}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      address: { ...(profile.address || {} as Address), country: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </form>

    </motion.div>
  );
}
