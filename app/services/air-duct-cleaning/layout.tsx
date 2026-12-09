import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Air Duct Cleaning Services | Residential & Commercial Alberta',
  description: 'Residential and commercial air duct cleaning for homes, offices, condos, warehouses, RTUs, MUAs, fan coils, exhaust systems, and high-dusting applications.',
  alternates: { canonical: "/services/air-duct-cleaning" },
  openGraph: {
    title: 'Air Duct Cleaning Services | Residential & Commercial Alberta',
    description: 'Residential and commercial air duct cleaning for homes, offices, condos, warehouses, RTUs, MUAs, fan coils, exhaust systems, and high-dusting applications.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
