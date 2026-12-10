import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Home,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type ServiceArea = {
  name: string;
  title: string;
  description: string;
  hero: string;
  commercialFocus: string[];
  residentialFocus: string[];
  nearby: string[];
};

const serviceAreas: Record<string, ServiceArea> = {
  edmonton: {
    name: "Edmonton",
    title: "Commercial Duct Cleaning Edmonton | RTUs, MUAs & Condo Dryer Vents",
    description:
      "Commercial duct cleaning support in Edmonton for offices, retail, warehouses, condos, RTUs, MUAs, fan coils, parkade exhausts, kitchen exhaust ducts, high-bay dusting, and multi-unit dryer vents.",
    hero:
      "Scoped commercial HVAC cleaning and transparent residential duct cleaning support for Edmonton properties.",
    commercialFocus: [
      "Office and retail ducted systems with after-hours scheduling options",
      "Warehouse and industrial ventilation cleaning, including high-bay dusting scope review",
      "Condo and apartment multi-unit dryer vent programs with completion documentation",
      "RTU, MUA, fan coil, reheat coil, parkade exhaust, and kitchen exhaust duct cleaning scopes",
    ],
    residentialFocus: [
      "Instant online pricing based on home size",
      "Unlimited supply and return vents included",
      "Dryer vent cleaning and BioClean sanitization add-ons",
      "Live residential appointment selection",
    ],
    nearby: ["St. Albert", "Sherwood Park", "Spruce Grove", "Leduc", "Fort Saskatchewan"],
  },
  "st-albert": {
    name: "St. Albert",
    title: "Commercial Duct Cleaning St. Albert | HVAC Cleaning & Reports",
    description:
      "St. Albert commercial and residential duct cleaning, dryer vent cleaning, boiler maintenance, BioClean sanitization, multi-unit dryer vent programs, and commercial close-out reporting.",
    hero:
      "Local St. Albert HVAC cleaning support for homes, condos, offices, retail spaces, and property-managed buildings.",
    commercialFocus: [
      "Property-manager and condo-board commercial bid support",
      "Multi-unit dryer vent cleaning with maintenance-file documentation",
      "RTU, MUA, fan coil, reheat coil, parkade exhaust, and kitchen exhaust duct scopes",
      "Portable HEPA options for upper floors and buildings where truck hose runs are impractical",
    ],
    residentialFocus: [
      "Local residential duct cleaning with unlimited vents included",
      "Transparent instant estimates before booking",
      "Dryer vent cleaning, boiler maintenance, and sanitization services",
      "No vent-count, environmental, or dirt-disposal fee surprises",
    ],
    nearby: ["Edmonton", "Morinville", "Sturgeon County", "Spruce Grove", "Northwest Alberta communities"],
  },
  "sherwood-park": {
    name: "Sherwood Park",
    title: "Commercial Duct Cleaning Sherwood Park | HVAC & Dryer Vents",
    description: "Commercial and residential duct cleaning in Sherwood Park for offices, retail, condos, warehouses, dryer vents, boilers, high dusting, and HVAC sanitization.",
    hero: "Commercial and residential HVAC cleaning support for Sherwood Park properties east of Edmonton.",
    commercialFocus: ["Retail and office ducted-system cleaning with flexible scheduling", "Commercial dryer vent and multi-unit maintenance programs", "RTU, MUA, fan coil, and high-bay dusting scope review", "Close-out reporting for property-management maintenance files"],
    residentialFocus: ["Transparent instant residential pricing", "Unlimited supply and return vents included", "Dryer vent, boiler, and BioClean sanitization add-ons", "No vent-count or debris-disposal fee surprises"],
    nearby: ["Edmonton", "Strathcona County", "Fort Saskatchewan", "Leduc", "St. Albert"],
  },
  "spruce-grove": {
    name: "Spruce Grove",
    title: "Duct Cleaning Spruce Grove | Commercial & Residential HVAC",
    description: "Residential and commercial duct cleaning in Spruce Grove with transparent home pricing, commercial bid support, dryer vent cleaning, boiler service, and sanitization.",
    hero: "Transparent residential quotes and scoped commercial HVAC cleaning support west of Edmonton.",
    commercialFocus: ["Small commercial, retail, office, and warehouse duct cleaning scopes", "RTU and MUA cleaning assessment support", "High-bay dusting and ventilation cleaning review", "Commercial close-out report and certificate structure"],
    residentialFocus: ["Instant online pricing by square footage", "Unlimited supply and return vents included", "Dryer vent cleaning and system sanitization options", "Live residential appointment selection"],
    nearby: ["Stony Plain", "Edmonton", "St. Albert", "Parkland County", "Morinville"],
  },
  leduc: {
    name: "Leduc",
    title: "Commercial Duct Cleaning Leduc | HVAC & Warehouse Cleaning",
    description: "Commercial and residential HVAC cleaning in Leduc for warehouses, offices, retail, RTUs, MUAs, high-bay dusting, dryer vents, boilers, and sanitization.",
    hero: "Commercial and residential duct cleaning support for Leduc and surrounding south Edmonton-region properties.",
    commercialFocus: ["Warehouse and light-industrial ventilation cleaning scopes", "RTU, MUA, fan coil, and high-bay dusting support", "Commercial dryer vent program review", "Documentation for property managers and maintenance files"],
    residentialFocus: ["Transparent residential duct cleaning packages", "Unlimited supply and return vents included", "Optional dryer vent and BioClean sanitization", "No hidden vent-count pricing"],
    nearby: ["Edmonton", "Nisku", "Beaumont", "Devon", "Sherwood Park"],
  },
  "fort-saskatchewan": {
    name: "Fort Saskatchewan",
    title: "Duct Cleaning Fort Saskatchewan | Commercial HVAC Services",
    description: "Residential and commercial duct cleaning in Fort Saskatchewan, including commercial HVAC scopes, dryer vents, boiler service, high dusting, and BioClean sanitization.",
    hero: "Residential transparency and commercial HVAC bid support for Fort Saskatchewan properties.",
    commercialFocus: ["Commercial and light-industrial duct cleaning assessments", "RTU, MUA, fan coil, and exhaust system scopes", "After-hours scheduling where operationally required", "Close-out report and completion certificate structure"],
    residentialFocus: ["Instant pricing for residential duct cleaning", "Unlimited vents and main trunk lines included", "Dryer vent, boiler, and sanitization options", "Clear add-on pricing before booking"],
    nearby: ["Edmonton", "Sherwood Park", "St. Albert", "Strathcona County", "Lamont"],
  },
  beaumont: {
    name: "Beaumont",
    title: "Duct Cleaning Beaumont | Residential & Commercial HVAC",
    description: "Beaumont residential and commercial duct cleaning, dryer vent cleaning, boiler maintenance, BioClean sanitization, and commercial documentation support.",
    hero: "Local residential and commercial HVAC cleaning support for Beaumont homes, offices, and property-managed buildings.",
    commercialFocus: ["Office, retail, and small commercial duct cleaning scopes", "RTU and fan-coil cleaning assessment support", "Multi-unit dryer vent program review", "Commercial completion documentation structure"],
    residentialFocus: ["Online instant quote calculator", "Unlimited supply and return vents included", "Dryer vent cleaning and BioClean add-ons", "No surprise vent-count fees"],
    nearby: ["Leduc", "Edmonton", "Devon", "Nisku", "Sherwood Park"],
  },
};

export function generateStaticParams() {
  return Object.keys(serviceAreas).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = serviceAreas[slug];
  if (!area) return {};

  return {
    title: area.title,
    description: area.description,
    alternates: { canonical: `/service-areas/${slug}` },
    openGraph: {
      title: area.title,
      description: area.description,
      type: "website",
    },
  };
}

export default async function ServiceAreaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const area = serviceAreas[slug];
  if (!area) notFound();

  return (
    <main className="min-h-screen bg-background pb-20 pt-28">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-4xl space-y-4">
          <Link href="/service-areas" className="text-sm font-medium text-primary hover:underline">
            ← All service areas
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <MapPin className="h-3.5 w-3.5" />
            <span>{area.name} Service Area</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            {area.name} Duct Cleaning & Commercial HVAC Services
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">{area.hero}</p>
          <div className="flex flex-col sm:flex-row gap-3 pt-3">
            <Button size="lg" className="rounded-full" asChild>
              <Link href="/commercial-quote">
                Request Commercial Bid
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="rounded-full" asChild>
              <Link href="/services-quote-form">Residential Instant Quote</Link>
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-10">
          <section className="rounded-3xl border border-border/60 bg-card p-7 shadow-soft">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5">
              <Building2 className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Commercial & Property-Manager Services in {area.name}</h2>
            <ul className="space-y-3 mb-6">
              {area.commercialFocus.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/90">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" className="rounded-full" asChild>
                <Link href="/services/air-duct-cleaning/commercial">Commercial service details</Link>
              </Button>
              <Button variant="outline" size="sm" className="rounded-full" asChild>
                <Link href="/commercial-close-out-sample">Sample close-out report</Link>
              </Button>
            </div>
          </section>

          <section className="rounded-3xl border border-border/60 bg-card p-7 shadow-soft">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5">
              <Home className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Residential HVAC Cleaning in {area.name}</h2>
            <ul className="space-y-3 mb-6">
              {area.residentialFocus.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/90">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button variant="outline" size="sm" className="rounded-full" asChild>
              <Link href="/services/air-duct-cleaning/residential">Residential service details</Link>
            </Button>
          </section>
        </div>


        <section className="rounded-3xl border border-border/60 bg-card p-7 sm:p-9 shadow-soft mb-10">
          <div className="max-w-3xl mb-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">Local cost and service answers</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{area.name} duct cleaning prices, timing, and scope</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <article>
              <h3 className="font-bold mb-2">How much does duct cleaning cost in {area.name}?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed"><strong className="text-foreground">Short answer:</strong> Residential duct cleaning starts at $320 + GST for an 800–1,500 sq. ft. home. Most 1,500–2,500 sq. ft. homes are estimated at $380–$420 + GST before optional add-ons.</p>
            </article>
            <article>
              <h3 className="font-bold mb-2">What is included in the residential package?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed"><strong className="text-foreground">Short answer:</strong> Unlimited supply and return vents, main trunk lines, and one residential furnace are included. Optional add-ons are itemized in the instant quote.</p>
            </article>
            <article>
              <h3 className="font-bold mb-2">How long does service take in {area.name}?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed"><strong className="text-foreground">Short answer:</strong> A typical residential appointment takes approximately 2–4 hours depending on home size, system access, furnace count, and selected add-ons.</p>
            </article>
            <article>
              <h3 className="font-bold mb-2">Can commercial work be scheduled around tenants or operations?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed"><strong className="text-foreground">Short answer:</strong> Yes. Commercial scopes can be planned for after-hours, weekend, overnight, or phased service windows depending on access, staffing, and building requirements.</p>
            </article>
          </div>
          <div className="mt-7 rounded-2xl bg-muted/50 p-5 text-sm text-muted-foreground">
            <strong className="text-foreground">Local proof note:</strong> Public reviews include multi-unit condo duct and dryer vent cleaning feedback, and the business maintains a 4.9-star Google rating across 99+ reviews.
          </div>
        </section>

        <section className="rounded-3xl bg-muted/40 border border-border/50 p-7 sm:p-9 mb-10">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <FileText className="h-7 w-7 text-primary mb-3" />
              <h3 className="font-bold mb-2">Close-Out Documentation</h3>
              <p className="text-sm text-muted-foreground">Commercial work can be packaged with photo-report structure, completion-certificate contents, and maintenance notes.</p>
            </div>
            <div>
              <CalendarClock className="h-7 w-7 text-primary mb-3" />
              <h3 className="font-bold mb-2">Tenant-Friendly Scheduling</h3>
              <p className="text-sm text-muted-foreground">After-hours, weekend, overnight, and phased commercial windows can be reviewed during the bid process.</p>
            </div>
            <div>
              <ShieldCheck className="h-7 w-7 text-primary mb-3" />
              <h3 className="font-bold mb-2">Vendor Documentation Support</h3>
              <p className="text-sm text-muted-foreground">WCB clearance letters, insurance certificates, safety records, and vendor onboarding requirements can be coordinated when required.</p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-slate-950 p-7 sm:p-9 text-white">
          <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <div className="flex items-center gap-2 text-sky-300 mb-3">
                <ClipboardCheck className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Serving {area.name} and nearby communities</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3">Ready to scope your {area.name} property?</h2>
              <p className="text-slate-300 max-w-3xl mb-4">
                Send mechanical details, photos, drawings, access notes, service windows, and reporting requirements for a commercial bid—or calculate transparent residential pricing online.
              </p>
              <div className="flex flex-wrap gap-2">
                {area.nearby.map((nearby) => (
                  <span key={nearby} className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200">
                    {nearby}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3 min-w-[220px]">
              <Button className="rounded-full bg-white text-slate-950 hover:bg-slate-100" asChild>
                <Link href="/commercial-quote">Start Commercial Bid</Link>
              </Button>
              <Button variant="outline" className="rounded-full border-white/25 bg-white/10 text-white hover:bg-white hover:text-slate-950" asChild>
                <a href="tel:780-686-6324">
                  <Phone className="mr-2 h-4 w-4" />
                  780-686-6324
                </a>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
