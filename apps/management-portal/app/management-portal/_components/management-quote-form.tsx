"use client";

import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { submitServicesQuote } from "@/lib/actions/services-quote";
import {
  managementQuoteSchema,
  type ManagementQuoteFormData,
} from "@/lib/schemas/management-quote";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const canadianProvinces = [
  { value: "AB", label: "Alberta" },
  { value: "BC", label: "British Columbia" },
  { value: "MB", label: "Manitoba" },
  { value: "NB", label: "New Brunswick" },
  { value: "NL", label: "Newfoundland and Labrador" },
  { value: "NS", label: "Nova Scotia" },
  { value: "ON", label: "Ontario" },
  { value: "PE", label: "Prince Edward Island" },
  { value: "QC", label: "Quebec" },
  { value: "SK", label: "Saskatchewan" },
  { value: "NT", label: "Northwest Territories" },
  { value: "NU", label: "Nunavut" },
  { value: "YT", label: "Yukon" },
];

function calculatePrice(data: Partial<ManagementQuoteFormData>) {
  let basePrice = 0;

  switch (data.squareFootage) {
    case "800 - 1500sqf":
      basePrice = 320;
      break;
    case "1500 - 2000sqf":
      basePrice = 380;
      break;
    case "2000 - 2500sqf":
      basePrice = 420;
      break;
    case "2500 - 3000sqf":
      basePrice = 500;
      break;
    case "3000 - 4000sqf":
      basePrice = 600;
      break;
  }

  if (data.furnaces === "2" || data.furnaces === "3") {
    basePrice += 150;
  }

  if (data.dryerVentCleaning && data.dryerVentLocation) {
    switch (data.dryerVentLocation) {
      case "Main Floor":
        basePrice += 45;
        break;
      case "Side of the Building up to 10FT / 3m":
        basePrice += 45;
        break;
      case "above 10FT / 3m up to 30FT / 10m":
        basePrice += 85;
        break;
      case "Roof Access":
        basePrice += 125;
        break;
    }
  }

  if (data.centralAirConditioning === "Yes") basePrice += 50;
  if (data.hrv === "Yes") basePrice += 85;
  if (data.centralVac === "Yes") basePrice += 85;
  if (data.systemSanitizer === "Yes") basePrice += 45;

  const gst = basePrice * 0.05;
  return { basePrice, gst, totalPrice: basePrice + gst };
}

function formatPhoneNumber(value: string) {
  const phoneNumber = value.replace(/[^\d]/g, "");
  if (phoneNumber.length < 4) return phoneNumber;
  if (phoneNumber.length < 7) {
    return `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3)}`;
  }
  return `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3, 6)}-${phoneNumber.slice(
    6,
    10
  )}`;
}

export function ManagementQuoteForm({ onSuccess }: { onSuccess?: () => void }) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [estimatedPrice, setEstimatedPrice] = React.useState({
    basePrice: 0,
    gst: 0,
    totalPrice: 0,
  });

  const form = useForm<ManagementQuoteFormData>({
    resolver: zodResolver(
      managementQuoteSchema
    ) as unknown as Resolver<ManagementQuoteFormData>,
    defaultValues: {
      furnaces: "1",
      buildingType: undefined,
      squareFootage: undefined,
      dryerVentCleaning: false,
      dryerVentLocation: undefined,
      centralAirConditioning: "not sure",
      hrv: "not sure",
      centralVac: "No",
      systemSanitizer: "No",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      companyName: "",
      additionalNotes: "",
      address: {
        street: "",
        street2: "",
        city: "",
        province: "",
        postalCode: "",
        country: "Canada",
      },
    },
  });

  React.useEffect(() => {
    const subscription = form.watch((value) => {
      setEstimatedPrice(calculatePrice(value as Partial<ManagementQuoteFormData>));
    });
    return () => subscription.unsubscribe();
  }, [form, form.watch]);

  async function onSubmit(data: ManagementQuoteFormData) {
    setIsLoading(true);
    try {
      const formData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        if (typeof value === "object") {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      });

      formData.append("dryerVentCleaning", String(data.dryerVentCleaning));
      formData.append("preferredDate1", new Date().toISOString());

      const result = await submitServicesQuote(formData);
      if (!result.success) {
        throw new Error(result.error || "Failed to create quote");
      }

      form.reset();
      setEstimatedPrice({ basePrice: 0, gst: 0, totalPrice: 0 });
      onSuccess?.();
    } catch (error) {
      console.error("Error creating quote:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const showDryerVentLocation = form.watch("dryerVentCleaning");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>New Professional Quote</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" {...form.register("firstName")} />
                {form.formState.errors.firstName && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.firstName.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" {...form.register("lastName")} />
                {form.formState.errors.lastName && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...form.register("email")} />
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  {...form.register("phone")}
                  placeholder="123-456-7890"
                  onChange={(e) =>
                    form.setValue("phone", formatPhoneNumber(e.target.value))
                  }
                />
                {form.formState.errors.phone && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name (optional)</Label>
              <Input id="companyName" {...form.register("companyName")} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="address.street">Street Address</Label>
                <Input id="address.street" {...form.register("address.street")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address.street2">Address Line 2</Label>
                <Input id="address.street2" {...form.register("address.street2")} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="address.city">City</Label>
                <Input id="address.city" {...form.register("address.city")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address.province">Province</Label>
                <Select
                  onValueChange={(value) => form.setValue("address.province", value)}
                  value={form.watch("address.province")}
                >
                  <SelectTrigger id="address.province">
                    <SelectValue placeholder="Select province" />
                  </SelectTrigger>
                  <SelectContent>
                    {canadianProvinces.map((province) => (
                      <SelectItem key={province.value} value={province.value}>
                        {province.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="address.postalCode">Postal Code</Label>
                <Input id="address.postalCode" {...form.register("address.postalCode")} />
              </div>
              <div className="space-y-2">
                <Label>Furnaces</Label>
                <Select
                  onValueChange={(value) => form.setValue("furnaces", value as ManagementQuoteFormData["furnaces"])}
                  value={form.watch("furnaces")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2 (+ $150 + GST)</SelectItem>
                    <SelectItem value="3">3 (+ $150 + GST)</SelectItem>
                    <SelectItem value="non">Only want Dryer Vent Cleaned</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Building Type</Label>
                <Select
                  onValueChange={(value) => form.setValue("buildingType", value as ManagementQuoteFormData["buildingType"])}
                  value={form.watch("buildingType")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select building type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="House">House</SelectItem>
                    <SelectItem value="Appartment">Apartment</SelectItem>
                    <SelectItem value="Townhouse">Townhouse</SelectItem>
                    <SelectItem value="Duplex">Duplex</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Square Footage</Label>
                <Select
                  onValueChange={(value) => form.setValue("squareFootage", value as ManagementQuoteFormData["squareFootage"])}
                  value={form.watch("squareFootage")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select square footage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="800 - 1500sqf">800 - 1500sqf ($320 + GST)</SelectItem>
                    <SelectItem value="1500 - 2000sqf">1500 - 2000sqf ($380 + GST)</SelectItem>
                    <SelectItem value="2000 - 2500sqf">2000 - 2500sqf ($420 + GST)</SelectItem>
                    <SelectItem value="2500 - 3000sqf">2500 - 3000sqf ($500 + GST)</SelectItem>
                    <SelectItem value="3000 - 4000sqf">3000 - 4000sqf ($600 + GST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Dryer Vent Cleaning</Label>
                <Select
                  onValueChange={(value) => form.setValue("dryerVentCleaning", value === "true")}
                  value={String(form.watch("dryerVentCleaning"))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="false">No</SelectItem>
                    <SelectItem value="true">Yes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {showDryerVentLocation && (
                <div className="space-y-2">
                  <Label>Dryer Vent Location</Label>
                  <Select
                    onValueChange={(value) => form.setValue("dryerVentLocation", value as ManagementQuoteFormData["dryerVentLocation"])}
                    value={form.watch("dryerVentLocation")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Main Floor">Main Floor ($45 + GST)</SelectItem>
                      <SelectItem value="Side of the Building up to 10FT / 3m">
                        Side of the Building up to 10FT / 3m ($45 + GST)
                      </SelectItem>
                      <SelectItem value="above 10FT / 3m up to 30FT / 10m">
                        Above 10FT / 3m up to 30FT / 10m ($85 + GST)
                      </SelectItem>
                      <SelectItem value="Roof Access">Roof Access ($125 + GST)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Central Air Conditioning ($50)</Label>
                <Select
                  onValueChange={(value) => form.setValue("centralAirConditioning", value as ManagementQuoteFormData["centralAirConditioning"])}
                  value={form.watch("centralAirConditioning")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                    <SelectItem value="not sure">Not Sure</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>HRV ($85)</Label>
                <Select
                  onValueChange={(value) => form.setValue("hrv", value as ManagementQuoteFormData["hrv"])}
                  value={form.watch("hrv")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                    <SelectItem value="not sure">Not Sure</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Central Vac ($85)</Label>
                <Select
                  onValueChange={(value) => form.setValue("centralVac", value as ManagementQuoteFormData["centralVac"])}
                  value={form.watch("centralVac")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>System Sanitizer ($45)</Label>
                <Select
                  onValueChange={(value) => form.setValue("systemSanitizer", value as ManagementQuoteFormData["systemSanitizer"])}
                  value={form.watch("systemSanitizer")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="additionalNotes">Additional Notes</Label>
              <Textarea id="additionalNotes" {...form.register("additionalNotes")} />
            </div>

            <Card className="bg-muted/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Estimated Price</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Base</span>
                  <span>${estimatedPrice.basePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST</span>
                  <span>${estimatedPrice.gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold border-t pt-1">
                  <span>Total</span>
                  <span>${estimatedPrice.totalPrice.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating Quote...
                </>
              ) : (
                "Create Quote"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
