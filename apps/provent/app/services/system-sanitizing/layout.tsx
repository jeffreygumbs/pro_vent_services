import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'HVAC System Sanitizing Alberta | BioClean & UV-C Options',
  description: 'HVAC system sanitizing using BioClean antimicrobial treatment and optional UV-C purification for residential and commercial properties in Alberta.',
  alternates: { canonical: "/services/system-sanitizing" },
  openGraph: {
    title: 'HVAC System Sanitizing Alberta | BioClean & UV-C Options',
    description: 'HVAC system sanitizing using BioClean antimicrobial treatment and optional UV-C purification for residential and commercial properties in Alberta.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
