import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'About Pro-Vent Services | St. Albert HVAC Cleaning Company',
  description: 'Learn about Pro-Vent Services, a St. Albert-based residential and commercial HVAC, duct, dryer vent, boiler, and sanitization service provider serving Edmonton and Alberta.',
  alternates: { canonical: "/about" },
  openGraph: {
    title: 'About Pro-Vent Services | St. Albert HVAC Cleaning Company',
    description: 'Learn about Pro-Vent Services, a St. Albert-based residential and commercial HVAC, duct, dryer vent, boiler, and sanitization service provider serving Edmonton and Alberta.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
