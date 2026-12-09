import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Antimicrobial HVAC Treatment Alberta | BioClean Sanitization',
  description: 'BioClean antimicrobial HVAC treatment for ductwork, furnaces, and ventilation systems after cleaning, renovations, odors, or contamination concerns.',
  alternates: { canonical: "/services/system-sanitizing/antimicrobial" },
  openGraph: {
    title: 'Antimicrobial HVAC Treatment Alberta | BioClean Sanitization',
    description: 'BioClean antimicrobial HVAC treatment for ductwork, furnaces, and ventilation systems after cleaning, renovations, odors, or contamination concerns.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
