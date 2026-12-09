import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Commercial Exhaust Duct Cleaning Alberta | Parkade & Ventilation',
  description: 'Commercial exhaust duct cleaning support for parkade exhaust systems, ventilation shafts, commercial properties, and hard-to-access ductwork across Edmonton and Alberta.',
  alternates: { canonical: "/services/air-duct-cleaning/exhaust" },
  openGraph: {
    title: 'Commercial Exhaust Duct Cleaning Alberta | Parkade & Ventilation',
    description: 'Commercial exhaust duct cleaning support for parkade exhaust systems, ventilation shafts, commercial properties, and hard-to-access ductwork across Edmonton and Alberta.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
