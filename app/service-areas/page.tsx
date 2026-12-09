import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Home, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Service Areas | Commercial & Residential HVAC Cleaning Alberta",
  description:
    "Pro-Vent Services supports residential and commercial HVAC, duct, dryer vent, boiler, and sanitization work across St. Albert, Edmonton, and surrounding Alberta communities.",
  alternates: { canonical: "/service-areas" },
};

const areas = [
  {
    slug: "edmonton",
    name: "Edmonton",
    description:
      "Commercial duct cleaning, rooftop-unit cleaning, multi-unit dryer vent programs, high-bay dusting, and residential HVAC cleaning support across Edmonton.",
  },
  {
    slug: "st-albert",
    name: "St. Albert",
    description:
      "Local residential and commercial duct cleaning, dryer vent cleaning, boiler maintenance, BioClean sanitization, and commercial reporting support in St. Albert.",
  },
  {
    slug: "sherwood-park",
    name: "Sherwood Park",
    description: "Commercial duct cleaning, retail and office HVAC scopes, multi-unit dryer vent programs, and transparent residential cleaning in Sherwood Park.",
  },
  {
    slug: "spruce-grove",
    name: "Spruce Grove",
    description: "Residential duct cleaning, commercial HVAC bid support, warehouse high dusting, dryer vents, boilers, and sanitization in Spruce Grove.",
  },
  {
    slug: "leduc",
    name: "Leduc",
    description: "Warehouse, office, retail, and residential duct cleaning support for Leduc, Nisku, and surrounding south Edmonton-region properties.",
  },
  {
    slug: "fort-saskatchewan",
    name: "Fort Saskatchewan",
    description: "Commercial and light-industrial HVAC cleaning scopes, residential duct cleaning, dryer vent service, and documentation support.",
  },
  {
    slug: "beaumont",
    name: "Beaumont",
    description: "Residential and small-commercial duct cleaning, dryer vent cleaning, boiler maintenance, sanitization, and close-out documentation support.",
  },
];

export default function ServiceAreasPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-28">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <MapPin className="h-3.5 w-3.5" />
            <span>Service Areas</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            HVAC Cleaning Services Across St. Albert, Edmonton & Surrounding Alberta
          </h1>
          <p className="text-muted-foreground text-lg">
            Pro-Vent Services supports homeowners, property managers, condo boards, general contractors, and facility teams with transparent residential pricing and scoped commercial bids.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {areas.map((area) => (
            <Link
              key={area.slug}
              href={`/service-areas/${area.slug}`}
              className="group rounded-3xl border border-border/60 bg-card p-7 shadow-soft transition-all hover:-translate-y-1 hover:border-primary/40"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5">
                <Building2 className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                {area.name} HVAC & Duct Cleaning
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-5">
                {area.description}
              </p>
              <span className="inline-flex items-center text-sm font-semibold text-primary">
                View {area.name} service details
                <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <div className="rounded-3xl bg-slate-950 p-7 sm:p-9 text-white grid lg:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">Not sure which quote path fits your building?</h2>
            <p className="text-slate-300 max-w-3xl">
              Homeowners can calculate instant residential pricing. Commercial and multi-unit stakeholders can request a scoped bid with documentation, access, scheduling, and reporting requirements.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button className="rounded-full bg-white text-slate-950 hover:bg-slate-100" asChild>
              <Link href="/services-quote-form">
                <Home className="mr-2 h-4 w-4" />
                Residential Quote
              </Link>
            </Button>
            <Button variant="outline" className="rounded-full border-white/25 bg-white/10 text-white hover:bg-white hover:text-slate-950" asChild>
              <Link href="/commercial-quote">Commercial Bid</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
