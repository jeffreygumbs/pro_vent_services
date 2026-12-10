import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: 'Duct Cleaning FAQs | Pricing, Preparation & HVAC Cleaning Questions',
  description: 'Answers to common questions about residential and commercial duct cleaning, pricing, preparation, sanitization, dryer vent maintenance, boiler service, and HVAC cleaning in Alberta.',
  alternates: { canonical: "/faqs" },
  openGraph: {
    title: 'Duct Cleaning FAQs | Pricing, Preparation & HVAC Cleaning Questions',
    description: 'Answers to common questions about residential and commercial duct cleaning, pricing, preparation, sanitization, dryer vent maintenance, boiler service, and HVAC cleaning in Alberta.',
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
