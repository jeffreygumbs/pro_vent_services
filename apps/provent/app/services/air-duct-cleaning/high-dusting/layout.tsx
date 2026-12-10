import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'High-Bay & Commercial High Dusting Alberta | Warehouse Cleaning',
  description: 'Commercial high dusting for warehouses, retail spaces, beams, ductwork, high-bay areas, and hard-to-reach building surfaces across Edmonton and Alberta.',
  alternates: { canonical: "/services/air-duct-cleaning/high-dusting" },
  openGraph: {
    title: 'High-Bay & Commercial High Dusting Alberta | Warehouse Cleaning',
    description: 'Commercial high dusting for warehouses, retail spaces, beams, ductwork, high-bay areas, and hard-to-reach building surfaces across Edmonton and Alberta.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
