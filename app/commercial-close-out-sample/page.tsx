import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sample Commercial HVAC Cleaning Close-Out Report | Pro-Vent Services",
  description:
    "View a sample commercial HVAC cleaning close-out report and completion certificate template used to document duct, RTU, MUA, coil, and dryer vent cleaning work.",
  alternates: {
    canonical: "/commercial-close-out-sample",
  },
};

const documentFields = [
  ["Property", "[Property / Building Name]"],
  ["Site Address", "[Street Address, City, Province]"],
  ["Property Manager", "[Client Contact]"],
  ["Work Order", "[WO / PO Number]"],
  ["Completion Date", "[Date]"],
  ["Technician Lead", "[Lead Technician]"],
];

const scopeRows = [
  {
    system: "Rooftop Units (RTUs)",
    before: "Dust/debris observed in blower compartment and connected duct sections",
    work: "Negative-pressure cleaning, component wipe-down, access-panel resealing",
    after: "Verified visually with timestamped photos",
  },
  {
    system: "Supply & Return Trunk Lines",
    before: "Interior duct contamination documented at representative access points",
    work: "Power-whip agitation and HEPA-filtered negative-pressure extraction",
    after: "Debris removed; access openings closed and secured",
  },
  {
    system: "Fan Coil / Reheat Coils",
    before: "Dust accumulation noted on accessible coil and cabinet surfaces",
    work: "Detailed cleaning of accessible coils, blower areas, and cabinet interiors",
    after: "Post-cleaning photos added to digital report",
  },
  {
    system: "Multi-Unit Dryer Vents",
    before: "Lint accumulation observed in representative vent runs",
    work: "Rotary brush/agitation cleaning from accessible termination points",
    after: "Airflow pathway cleared; exceptions noted where access is restricted",
  },
];

const certificateItems = [
  "Property and work-order identification",
  "Systems and scope completed",
  "Completion date and technician lead",
  "Exceptions, access limitations, or follow-up recommendations",
  "Timestamped before-and-after photo appendix",
  "Maintenance-file copy for property manager, board, insurer, or auditor",
];

export default function CommercialCloseOutSamplePage() {
  return (
    <main className="min-h-screen bg-muted/30 pb-20 pt-28">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/services/air-duct-cleaning/commercial"
              className="text-sm font-medium text-primary hover:underline"
            >
              ← Back to Commercial Duct Cleaning
            </Link>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
              Sample Commercial Close-Out Report
            </h1>
            <p className="mt-3 max-w-3xl text-muted-foreground sm:text-lg">
              A transparent example of the reporting structure Pro-Vent can provide after commercial HVAC, duct, coil, or multi-unit dryer vent cleaning. This is a sample template—not a claim about a real project.
            </p>
          </div>
          <Button className="shrink-0 rounded-full" asChild>
            <a href="/provent-commercial-close-out-sample.pdf" download>
              <Download className="mr-2 h-4 w-4" />
              Download Sample PDF
            </a>
          </Button>
        </div>

        <div className="overflow-hidden rounded-3xl border border-border/70 bg-white shadow-2xl">
          <div className="border-b border-slate-200 bg-slate-950 px-6 py-8 text-white sm:px-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                  <FileText className="h-3.5 w-3.5" />
                  Sample Template — Not a Real Project
                </div>
                <h2 className="text-2xl font-extrabold sm:text-4xl">
                  HVAC Cleaning Close-Out Report
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                  Documentation package for commercial maintenance files, condo-board records, insurance documentation, procurement files, and internal compliance review.
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-sm">
                <p className="font-semibold text-sky-200">Pro-Vent Services</p>
                <p className="mt-1 text-slate-300">St. Albert / Edmonton, Alberta</p>
                <p className="text-slate-300">(780) 686-6324</p>
                <p className="text-slate-300">info@proventservices.ca</p>
              </div>
            </div>
          </div>

          <section className="grid gap-6 border-b border-slate-200 px-6 py-8 sm:grid-cols-2 sm:px-10 lg:grid-cols-3">
            {documentFields.map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-1 font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </section>

          <section className="border-b border-slate-200 px-6 py-8 sm:px-10">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-950">Scope of Work & Verification Summary</h2>
                <p className="text-sm text-slate-500">Representative example only. Final reports reflect the actual approved scope and site conditions.</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-4 py-3">System / Area</th>
                    <th className="px-4 py-3">Before Condition</th>
                    <th className="px-4 py-3">Work Performed</th>
                    <th className="px-4 py-3">After Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {scopeRows.map((row) => (
                    <tr key={row.system} className="align-top">
                      <td className="px-4 py-4 font-semibold text-slate-950">{row.system}</td>
                      <td className="px-4 py-4 text-slate-600">{row.before}</td>
                      <td className="px-4 py-4 text-slate-600">{row.work}</td>
                      <td className="px-4 py-4 text-slate-600">{row.after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border-b border-slate-200 px-6 py-8 sm:px-10">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Camera className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-950">Timestamped Photo Appendix</h2>
                <p className="text-sm text-slate-500">Final reports use actual field photos. Placeholders below show the intended evidence structure.</p>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {[
                ["BEFORE — RTU blower compartment", "[Insert timestamped before photo]"],
                ["AFTER — RTU blower compartment", "[Insert timestamped after photo]"],
                ["BEFORE — Main return trunk access point", "[Insert timestamped before photo]"],
                ["AFTER — Main return trunk access point", "[Insert timestamped after photo]"],
              ].map(([title, placeholder]) => (
                <div key={title} className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="flex h-48 items-center justify-center bg-[repeating-linear-gradient(45deg,#f8fafc,#f8fafc_12px,#eef2f7_12px,#eef2f7_24px)] px-6 text-center text-sm font-semibold text-slate-500">
                    {placeholder}
                  </div>
                  <div className="border-t border-slate-200 bg-white px-4 py-3">
                    <p className="text-sm font-bold text-slate-900">{title}</p>
                    <p className="mt-1 text-xs text-slate-500">Camera date/time + technician note appended in final PDF</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-8 px-6 py-8 sm:px-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <h2 className="text-2xl font-bold text-slate-950">Certificate of Completion Contents</h2>
              </div>
              <div className="space-y-3">
                {certificateItems.map((item) => (
                  <div key={item} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <span className="text-sm font-medium text-slate-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border-2 border-slate-900 p-6">
              <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Sample Certificate</p>
                  <h3 className="mt-1 text-xl font-extrabold text-slate-950">Certificate of HVAC Cleaning Completion</h3>
                </div>
                <BadgeCheck className="h-10 w-10 text-primary" />
              </div>
              <dl className="space-y-4 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Property</dt><dd className="font-semibold text-right">[Property Name]</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Scope</dt><dd className="font-semibold text-right">[Approved Cleaning Scope]</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Completion Date</dt><dd className="font-semibold text-right">[Date]</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-slate-500">Report Reference</dt><dd className="font-semibold text-right">[Report / WO Number]</dd></div>
              </dl>
              <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                Sample only. This template does not certify that any property or system has been cleaned. A completion certificate is issued only after actual work is completed and reviewed.
              </div>
            </div>
          </section>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sky-300">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Commercial Reporting Standard</span>
            </div>
            <h2 className="text-2xl font-bold sm:text-3xl">Need this level of documentation for your building?</h2>
            <p className="mt-2 max-w-3xl text-slate-300">
              Include reporting requirements, access constraints, vendor onboarding needs, and preferred service windows in your commercial bid request.
            </p>
          </div>
          <Button size="lg" className="rounded-full" asChild>
            <Link href="/commercial-quote">
              Request Commercial Bid
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
