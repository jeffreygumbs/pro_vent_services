import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Residential Boiler Cleaning Alberta | Maintenance & Tune-Up',
  description: 'Residential boiler cleaning and maintenance support for safer, cleaner, more reliable home heating systems across St. Albert, Edmonton, and Alberta.',
  alternates: { canonical: "/services/boiler-cleaning/residential" },
  openGraph: {
    title: 'Residential Boiler Cleaning Alberta | Maintenance & Tune-Up',
    description: 'Residential boiler cleaning and maintenance support for safer, cleaner, more reliable home heating systems across St. Albert, Edmonton, and Alberta.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
