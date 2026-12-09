import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, ClipboardCheck, Clock, FileText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type CommercialService = {
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  scope: string[];
  documentation: string[];
  faqs: { question: string; answer: string }[];
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://proventservices.ca";

const services: Record<string, CommercialService> = {
  "rtu-mua-cleaning": {
    name: "RTU and MUA Cleaning",
    title: "RTU & MUA Cleaning Edmonton | Commercial HVAC Cleaning",
    description: "Commercial rooftop unit and make-up air unit cleaning support for offices, retail, warehouses, condos, and property-managed buildings in Edmonton, St. Albert, and Alberta.",
    h1: "Commercial RTU & MUA Cleaning in Edmonton and Alberta",
    intro: "Rooftop units and make-up air units accumulate dust, debris, and contamination that restrict airflow and increase mechanical strain. Pro-Vent scopes commercial RTU and MUA cleaning around roof access, tenant disruption, system configuration, and documentation requirements.",
    scope: ["Rooftop packaged units and associated duct drops", "Make-up air units and fresh-air pathways", "Accessible fan compartments, coils, filters, and surrounding ductwork", "After-hours, weekend, or phased scheduling where required"],
    documentation: ["Commercial scope-of-work summary", "Timestamped before-and-after photo report structure", "Completion certificate contents", "Maintenance notes and exception reporting"],
    faqs: [
      { question: "Can RTU and MUA cleaning be done after hours?", answer: "Yes. Commercial work can be scoped around after-hours, weekend, overnight, or phased service windows to reduce tenant and operational disruption." },
      { question: "What information is needed for an RTU cleaning bid?", answer: "Useful details include building type, unit count, roof access, approximate square footage, photos, mechanical drawings, and any vendor-onboarding requirements." },
    ],
  },
  "condo-dryer-vent-cleaning": {
    name: "Condo Dryer Vent Cleaning",
    title: "Condo Dryer Vent Cleaning Edmonton | Multi-Unit Programs",
    description: "Multi-unit condo and apartment dryer vent cleaning programs in Edmonton and Alberta with scheduling coordination, maintenance documentation, and completion reporting.",
    h1: "Multi-Unit Condo Dryer Vent Cleaning Programs",
    intro: "Condo and apartment dryer vents require coordinated access, consistent documentation, and repeatable scheduling. Pro-Vent supports property managers and boards with scoped multi-unit dryer vent programs built around building layout, vent count, access constraints, and reporting requirements.",
    scope: ["Individual suite dryer vent cleaning", "Common-area and laundry-room vent pathways", "High-rise and multi-story access planning", "Resident scheduling coordination support"],
    documentation: ["Unit-by-unit completion records structure", "Photo documentation where accessible", "Completion certificate contents for maintenance files", "Exception notes for blocked, damaged, or inaccessible vents"],
    faqs: [
      { question: "How often should condo dryer vents be cleaned?", answer: "Many buildings use annual or biennial programs depending on usage, vent length, lint accumulation, and insurance or maintenance requirements." },
      { question: "Can cleaning be coordinated across many suites?", answer: "Yes. Multi-unit programs can be organized in phases with notice windows, suite access planning, and completion tracking." },
    ],
  },
  "high-bay-dusting": {
    name: "High-Bay Dusting",
    title: "High-Bay Dusting Edmonton | Warehouse & Commercial High Dusting",
    description: "Commercial high-bay dusting for warehouses, retail, beams, ductwork, ceiling structures, and hard-to-reach surfaces in Edmonton, St. Albert, and Alberta.",
    h1: "Warehouse and Commercial High-Bay Dusting",
    intro: "High-bay dust accumulation can affect indoor air quality, product cleanliness, fire-load concerns, and the professional appearance of commercial spaces. Pro-Vent scopes high dusting around lift access, ceiling height, operational hours, and surface types.",
    scope: ["Warehouse beams, joists, ductwork, and ceiling structures", "Retail and commercial high surfaces", "Dust removal around ventilation and mechanical equipment", "After-hours cleaning to reduce operational disruption"],
    documentation: ["Area-by-area service summary", "Before-and-after photo report structure", "Completion certificate contents", "Safety and access notes"],
    faqs: [
      { question: "What information is needed for high-bay dusting quotes?", answer: "Ceiling height, approximate square footage, photos, lift access, inventory or equipment layout, and preferred service windows help produce an accurate scope." },
      { question: "Can work be completed outside business hours?", answer: "Yes. High-bay dusting can be scheduled around evenings, weekends, shutdowns, or phased operational windows." },
    ],
  },
  "parkade-exhaust-cleaning": {
    name: "Parkade Exhaust Cleaning",
    title: "Parkade Exhaust Cleaning Edmonton | Commercial Ventilation",
    description: "Parkade exhaust duct and ventilation cleaning support for condos, commercial buildings, parkades, and property managers in Edmonton and Alberta.",
    h1: "Commercial Parkade Exhaust and Ventilation Cleaning",
    intro: "Parkade exhaust pathways collect vehicle-related dust, soot, and debris. Pro-Vent scopes parkade exhaust cleaning around shaft configuration, fan access, building operations, and property-manager documentation needs.",
    scope: ["Parkade exhaust ducts and accessible ventilation pathways", "Fan and shaft access review", "Multi-level parkade cleaning scopes", "Phased work around residents and building operations"],
    documentation: ["System and access summary", "Timestamped photo report structure", "Completion certificate contents", "Deficiency and exception notes"],
    faqs: [
      { question: "Do parkade exhaust systems require specialized scoping?", answer: "Yes. Access, shaft geometry, fan arrangement, contamination type, and building-use constraints should be reviewed before pricing." },
    ],
  },
  "coil-cleaning": {
    name: "Commercial Coil Cleaning",
    title: "Commercial Coil Cleaning Edmonton | Fan Coil & Reheat Coil Cleaning",
    description: "Commercial fan coil, reheat coil, and HVAC coil cleaning support for offices, condos, retail, and property-managed buildings across Edmonton and Alberta.",
    h1: "Commercial Fan Coil, Reheat Coil, and HVAC Coil Cleaning",
    intro: "Dirty coils reduce heat-transfer efficiency and can contribute to airflow, odor, and maintenance problems. Pro-Vent scopes commercial coil cleaning around equipment type, access, condition, building use, and documentation requirements.",
    scope: ["Fan coil and reheat coil cleaning scopes", "Accessible HVAC coil and cabinet cleaning", "RTU coil-related cleaning where scoped", "Commercial maintenance documentation support"],
    documentation: ["Coil condition observations", "Before-and-after photo structure", "Completion certificate contents", "Maintenance recommendations and exceptions"],
    faqs: [
      { question: "Can coil cleaning be bundled with duct cleaning?", answer: "Yes. Coil, duct, RTU, MUA, and dryer vent scopes can be combined into a single commercial assessment where practical." },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(services).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = services[slug];
  if (!service) return {};
  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/commercial/${slug}` },
    openGraph: { title: service.title, description: service.description, type: "website" },
  };
}

export default async function CommercialServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services[slug];
  if (!service) notFound();
  const url = `${siteUrl}/services/commercial/${slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: service.name,
        description: service.description,
        url,
        provider: { "@id": `${siteUrl}/#business` },
        areaServed: ["Edmonton", "St. Albert", "Alberta"],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Services", item: `${siteUrl}/services/air-duct-cleaning` },
          { "@type": "ListItem", position: 2, name: "Commercial Services", item: `${siteUrl}/services/air-duct-cleaning/commercial` },
          { "@type": "ListItem", position: 3, name: service.name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: service.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-background pb-20 pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl space-y-5">
          <Link href="/services/air-duct-cleaning/commercial" className="text-sm font-medium text-primary hover:underline">← Commercial HVAC services</Link>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Commercial Service
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">{service.h1}</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">{service.intro}</p>
          <div className="flex flex-col sm:flex-row gap-3 pt-3">
            <Button size="lg" className="rounded-full" asChild><Link href="/commercial-quote">Request Commercial Bid<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            <Button size="lg" variant="outline" className="rounded-full" asChild><Link href="/commercial-close-out-sample">View Sample Report</Link></Button>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border bg-card p-7 shadow-soft">
            <div className="mb-5 flex items-center gap-3"><ClipboardCheck className="h-6 w-6 text-primary" /><h2 className="text-2xl font-bold">Scope of Work</h2></div>
            <div className="space-y-3">{service.scope.map((item) => <div key={item} className="flex gap-3 text-sm text-muted-foreground"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{item}</span></div>)}</div>
          </section>
          <section className="rounded-3xl border bg-card p-7 shadow-soft">
            <div className="mb-5 flex items-center gap-3"><FileText className="h-6 w-6 text-primary" /><h2 className="text-2xl font-bold">Close-Out Documentation</h2></div>
            <div className="space-y-3">{service.documentation.map((item) => <div key={item} className="flex gap-3 text-sm text-muted-foreground"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{item}</span></div>)}</div>
          </section>
        </div>

        <section className="mt-14 rounded-3xl bg-muted/50 p-7 sm:p-9">
          <div className="mb-6 flex items-center gap-3"><Clock className="h-6 w-6 text-primary" /><h2 className="text-2xl font-bold">Commercial Scheduling Questions</h2></div>
          <div className="grid gap-5 md:grid-cols-2">{service.faqs.map((faq) => <div key={faq.question} className="rounded-2xl border bg-card p-5"><h3 className="font-bold">{faq.question}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p></div>)}</div>
        </section>
      </div>
    </main>
  );
}
