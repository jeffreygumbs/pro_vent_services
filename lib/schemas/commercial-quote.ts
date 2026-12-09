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
  companyName: z.string().min(2, "Company or property name is required"),
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().regex(/^(\d{3}-\d{3}-\d{4}|\d{10})$/, "Enter a valid 10-digit phone number"),
  buildingType: z.enum(commercialBuildingTypes, { message: "Select a building type" }),
  squareFootage: z.string().min(1, "Approximate square footage is required"),
  serviceInterests: z.array(z.enum(commercialServiceInterests)).min(1, "Select at least one system or service"),
  rtuCount: z.string().optional(),
  muaCount: z.string().optional(),
  fanCoilCount: z.string().optional(),
  dryerVentCount: z.string().optional(),
  preferredTiming: z.enum(["Business hours", "After hours", "Weekend", "Overnight", "Flexible"]),
  vendorPortalRequirements: z.string().optional(),
  siteAccessNotes: z.string().optional(),
  projectDetails: z.string().min(10, "Tell us a little more about the project").max(4000),
  address: z.object({
    street: z.string().min(3, "Street address is required"),
    street2: z.string().optional(),
    city: z.string().min(2, "City is required"),
    province: z.string().min(2, "Province is required"),
    postalCode: z.string().min(6, "Postal code is required"),
    country: z.string().optional(),
  }),
});

export type CommercialQuoteFormData = z.infer<typeof commercialQuoteSchema>;
