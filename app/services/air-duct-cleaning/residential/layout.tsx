import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Residential Duct Cleaning St. Albert & Edmonton | Unlimited Vents',
  description: 'Transparent residential duct cleaning with unlimited supply and return vents, main trunk lines, one furnace, instant pricing, and optional dryer vent or BioClean sanitization.',
  alternates: { canonical: "/services/air-duct-cleaning/residential" },
  openGraph: {
    title: 'Residential Duct Cleaning St. Albert & Edmonton | Unlimited Vents',
    description: 'Transparent residential duct cleaning with unlimited supply and return vents, main trunk lines, one furnace, instant pricing, and optional dryer vent or BioClean sanitization.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
