import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Deep HVAC Cleaning & Sanitization Alberta | BioClean Service',
  description: 'Deep HVAC cleaning and sanitization support for homes and commercial buildings needing odor, microbial, renovation dust, or contamination treatment.',
  alternates: { canonical: "/services/system-sanitizing/deep-cleaning" },
  openGraph: {
    title: 'Deep HVAC Cleaning & Sanitization Alberta | BioClean Service',
    description: 'Deep HVAC cleaning and sanitization support for homes and commercial buildings needing odor, microbial, renovation dust, or contamination treatment.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
