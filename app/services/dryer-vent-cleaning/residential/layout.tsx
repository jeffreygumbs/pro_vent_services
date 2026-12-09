import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Residential Dryer Vent Cleaning Alberta | Annual Lint Removal',
  description: 'Residential dryer vent cleaning to remove lint buildup, reduce drying times, improve airflow, and support household fire-risk reduction.',
  alternates: { canonical: "/services/dryer-vent-cleaning/residential" },
  openGraph: {
    title: 'Residential Dryer Vent Cleaning Alberta | Annual Lint Removal',
    description: 'Residential dryer vent cleaning to remove lint buildup, reduce drying times, improve airflow, and support household fire-risk reduction.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
