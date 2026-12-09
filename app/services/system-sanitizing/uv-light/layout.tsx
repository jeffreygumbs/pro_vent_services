import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'UV-C HVAC Light Installation Alberta | Air Purification',
  description: 'UV-C HVAC light and purification options for residential and commercial systems, supporting cleaner coils and reduced microbial growth in HVAC equipment.',
  alternates: { canonical: "/services/system-sanitizing/uv-light" },
  openGraph: {
    title: 'UV-C HVAC Light Installation Alberta | Air Purification',
    description: 'UV-C HVAC light and purification options for residential and commercial systems, supporting cleaner coils and reduced microbial growth in HVAC equipment.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
