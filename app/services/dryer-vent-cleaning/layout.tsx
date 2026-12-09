import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Dryer Vent Cleaning St. Albert & Edmonton | Fire-Risk Reduction',
  description: 'Professional dryer vent cleaning for homes, condos, apartments, laundromats, and commercial laundry systems. Reduce lint buildup, improve airflow, and support fire-risk reduction.',
  alternates: { canonical: "/services/dryer-vent-cleaning" },
  openGraph: {
    title: 'Dryer Vent Cleaning St. Albert & Edmonton | Fire-Risk Reduction',
    description: 'Professional dryer vent cleaning for homes, condos, apartments, laundromats, and commercial laundry systems. Reduce lint buildup, improve airflow, and support fire-risk reduction.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
