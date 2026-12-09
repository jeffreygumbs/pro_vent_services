import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Boiler Cleaning Services Alberta | Residential & Commercial',
  description: 'Residential and commercial boiler cleaning, maintenance, descaling, tuning, and inspection support for properties across St. Albert, Edmonton, and Alberta.',
  alternates: { canonical: "/services/boiler-cleaning" },
  openGraph: {
    title: 'Boiler Cleaning Services Alberta | Residential & Commercial',
    description: 'Residential and commercial boiler cleaning, maintenance, descaling, tuning, and inspection support for properties across St. Albert, Edmonton, and Alberta.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
