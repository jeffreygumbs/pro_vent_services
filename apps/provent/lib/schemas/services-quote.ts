import { z } from "zod";

export const servicesQuoteSchema = z.object({
  furnaces: z.enum(["1", "2", "3", "non"]),
  buildingType: z.enum(["House", "Apartment", "Townhouse", "Duplex", "Other"], { message: "Select a building type" }),
  squareFootage: z.enum([
    "800 - 1500sqf",
    "1500 - 2000sqf",
    "2000 - 2500sqf",
    "2500 - 3000sqf",
    "3000 - 4000sqf"
  ], { message: "Select the approximate square footage" }),
  dryerVentCleaning: z.boolean(),
  dryerVentLocation: z.string()
    .transform(val => val === "undefined" ? undefined : val)
    .pipe(
      z.enum([
        "Main Floor",
        "Side of the Building up to 10FT / 3m",
        "above 10FT / 3m up to 30FT / 10m",
        "Roof Access"
      ]).optional()
    ),
  centralAirConditioning: z.string()
    .transform(val => val === "undefined" ? "not sure" : val)
    .pipe(z.enum(["Yes", "No", "not sure"])),
  hrv: z.string()
    .transform(val => val === "undefined" ? "not sure" : val)
    .pipe(z.enum(["Yes", "No", "not sure"])),
  centralVac: z.string()
    .transform(val => val === "undefined" ? "No" : val)
    .pipe(z.enum(["Yes", "No"])),
  systemSanitizer: z.string()
    .transform(val => val === "undefined" ? "No" : val)
    .pipe(z.enum(["Yes", "No"])),
  additionalNotes: z.string().max(2000).optional(),
  preferredDate1: z.date(),
  preferredDate2: z.date().optional(),
  preferredTime2: z.string().max(40).optional(),
  preferredDate3: z.date().optional(),
  preferredTime3: z.string().max(40).optional(),
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  companyName: z.string().trim().max(120).optional(),
  email: z.string().trim().email().max(254),
  phone: z.string().regex(/^(\d{3}-\d{3}-\d{4}|\d{10})$/),
  address: z.object({
    street: z.string().trim().min(3).max(120),
    street2: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2).max(80),
    province: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().min(5).max(16),
    country: z.string().trim().max(80)
  })
});

export type ServicesQuoteFormData = z.infer<typeof servicesQuoteSchema>;
