import { z } from "zod";

export const commercialBuildingTypes = [
  "Office / Professional",
  "Retail / Shopping Centre",
  "Condo / Multi-Unit Residential",
  "Warehouse / Industrial",
  "Restaurant / Hospitality",
  "Healthcare / Clinic",
  "School / Institutional",
  "Other Commercial Facility",
] as const;

export const commercialServiceInterests = [
  "Commercial HVAC duct cleaning",
  "Rooftop Units (RTUs)",
  "Make-Up Air Units (MUAs)",
  "Fan coil / reheat coils",
  "Parkade exhaust systems",
  "Commercial kitchen exhaust ducts",
  "High-bay warehouse dusting",
  "Multi-unit condo dryer vents",
  "BioClean system sanitizing",
] as const;

export const commercialQuoteSchema = z.object({
  companyName: z.string().trim().min(2, "Company or property name is required").max(120),
  firstName: z.string().trim().min(2, "First name is required").max(80),
  lastName: z.string().trim().min(2, "Last name is required").max(80),
  email: z.string().trim().email("Enter a valid email address").max(254),
  phone: z.string().regex(/^(\d{3}-\d{3}-\d{4}|\d{10})$/, "Enter a valid 10-digit phone number"),
  buildingType: z.enum(commercialBuildingTypes, { message: "Select a building type" }),
  squareFootage: z.string().trim().min(1, "Approximate square footage is required").max(40),
  serviceInterests: z.array(z.enum(commercialServiceInterests)).min(1, "Select at least one system or service"),
  rtuCount: z.string().trim().max(20).optional(),
  muaCount: z.string().trim().max(20).optional(),
  fanCoilCount: z.string().trim().max(20).optional(),
  dryerVentCount: z.string().trim().max(20).optional(),
  preferredTiming: z.enum(["Business hours", "After hours", "Weekend", "Overnight", "Flexible"]),
  vendorPortalRequirements: z.string().trim().max(1000).optional(),
  siteAccessNotes: z.string().trim().max(1000).optional(),
  projectDetails: z.string().trim().min(10, "Tell us a little more about the project").max(4000),
  address: z.object({
    street: z.string().trim().min(3, "Street address is required").max(120),
    street2: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2, "City is required").max(80),
    province: z.string().trim().min(2, "Province is required").max(80),
    postalCode: z.string().trim().min(5, "Postal code is required").max(16),
    country: z.string().trim().max(80).optional(),
  }),
});

export type CommercialQuoteFormData = z.infer<typeof commercialQuoteSchema>;
