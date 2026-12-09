import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Commercial & Condo Dryer Vent Cleaning Alberta | Multi-Unit Programs',
  description: 'Multi-unit dryer vent cleaning programs for condos, apartments, laundromats, and commercial properties with maintenance documentation and completion reporting.',
  alternates: { canonical: "/services/dryer-vent-cleaning/commercial" },
  openGraph: {
    title: 'Commercial & Condo Dryer Vent Cleaning Alberta | Multi-Unit Programs',
    description: 'Multi-unit dryer vent cleaning programs for condos, apartments, laundromats, and commercial properties with maintenance documentation and completion reporting.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
