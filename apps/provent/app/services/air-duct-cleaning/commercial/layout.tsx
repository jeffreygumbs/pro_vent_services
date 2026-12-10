import { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Commercial & Industrial Duct Cleaning | Pro-Vent Services Alberta",
  description:
    "Compliance-ready commercial HVAC and duct cleaning for RTUs, MUAs, fan coils, parkade exhausts, kitchen exhaust ducts, warehouses, condos, offices, and multi-unit dryer vents.",
};

export default function CommercialLayout({ children }: { children: ReactNode }) {
  return children;
}
