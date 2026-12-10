import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Boiler Maintenance Alberta | Cleaning, Descaling & Service Plans',
  description: 'Boiler maintenance, cleaning, descaling, and seasonal service support for residential and commercial heating systems in Alberta.',
  alternates: { canonical: "/services/boiler-cleaning/maintenance" },
  openGraph: {
    title: 'Boiler Maintenance Alberta | Cleaning, Descaling & Service Plans',
    description: 'Boiler maintenance, cleaning, descaling, and seasonal service support for residential and commercial heating systems in Alberta.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
