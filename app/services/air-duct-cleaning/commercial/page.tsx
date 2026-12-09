"use client";

import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  FileText,
  HardHat,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  Wind,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const mechanicalSystems = [
  {
    title: "Rooftop Units (RTUs)",
    description: "Commercial rooftop unit cleaning for air handlers, coils, blower compartments, and connected distribution ductwork.",
  },
  {
    title: "Make-Up Air Units (MUAs)",
    description: "Detailed cleaning of fresh-air intake systems, filters, housings, coils, and downstream supply trunks.",
  },
  {
    title: "Fan Coil & Reheat Coils",
    description: "Fan coil, reheat coil, and terminal-unit cleaning for offices, condos, hotels, schools, and multi-zone buildings.",
  },
  {
    title: "Parkade Exhaust Systems",
    description: "Dust and debris removal for parkade exhaust ducts, shafts, and ventilation pathways with documented close-out photos.",
  },
  {
    title: "Commercial Kitchen Exhaust Ducts",
    description: "Commercial kitchen exhaust duct cleaning support, access coordination, and system documentation for restaurant facilities.",
  },
  {
    title: "High-Bay Warehouse Dusting",
    description: "High-level dusting for beams, joists, ducting, lighting, and hard-to-reach warehouse surfaces using lift-capable crews.",
  },
  {
    title: "Multi-Unit Condo Dryer Vents",
    description: "Bundled dryer vent cleaning programs for condo corporations, apartment buildings, townhome complexes, and property managers.",
  },
  {
    title: "Commercial Ducted Systems",
    description: "Negative-pressure cleaning of supply and return ductwork, main trunks, branch lines, diffusers, and air distribution components.",
  },
];

const deliverables = [
  {
    title: "Timestamped Before & After Report",
    description: "Digital PDF documentation of main trunks, coils, RTUs, access points, dryer vents, and corrective work completed.",
    icon: FileText,
  },
  {
    title: "Certificate of HVAC Cleaning",
    description: "Completion documentation for building maintenance logs, insurance files, condo board records, and fire-code compliance support.",
    icon: ClipboardCheck,
  },
  {
    title: "After-Hours & Weekend Scheduling",
    description: "Work windows designed around tenants, shoppers, office staff, production schedules, and building security requirements.",
    icon: CalendarClock,
  },
  {
    title: "Portable HEPA & High-Rise Capability",
    description: "Truck-mounted negative pressure plus portable commercial HEPA units for upper floors and buildings where hose runs are impractical.",
    icon: Truck,
  },
];

const complianceItems = [
  "WCB clearance-letter coordination for approved vendor processes",
  "Certificate of insurance coordination for commercial bid packages",
  "Safety-training record support for requirements such as CSTS-09, WHMIS, fall protection, aerial lift, or confined space",
  "Vendor portal onboarding support for ISNetworld, Avetta, ComplyWorks, and ContractorCheck requirements",
];

const commercialProof = [
  {
    quote:
      "Marco was very friendly and thorough. Explained everything he was doing. Reasonably priced and no surprise charges!",
    author: "Robin",
    role: "Small Business Owner",
  },
  {
    quote:
      "Ourselves and three others used Marco to clean the ducts and dryer vents in our condo site in Oxford. We were getting dust on the surface of our tables and floor; after Marco did his job, no more dust. The other people here are also very happy with his work.",
    author: "Kathy Hammett",
    role: "Multi-Unit Condo Client",
  },
];

export default function CommercialPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={stagger}
        className="relative min-h-[76vh] w-full flex items-center"
      >
        <Image
          src="/commercial-hero.jpg"
          alt="Commercial HVAC Services"
          fill
          className="object-cover brightness-50"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-900/25" />
        <motion.div
          variants={fadeIn}
          className="relative z-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-24 w-full"
        >
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs sm:text-sm font-medium text-sky-200 backdrop-blur-md">
              <Building2 className="h-4 w-4 text-sky-400" />
              <span>Commercial & Industrial HVAC Cleaning</span>
            </div>
            <motion.h1
              variants={fadeIn}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]"
            >
              Commercial Duct Cleaning With the Documentation Property Managers Need.
            </motion.h1>
            <motion.p
              variants={fadeIn}
              className="text-lg sm:text-xl text-slate-200 max-w-2xl leading-relaxed"
            >
              Compliance-ready cleaning for offices, condos, retail centres, warehouses, RTUs, MUAs, fan coils, parkade exhausts, kitchen exhaust ducts, high-bay spaces, and multi-unit dryer vents.
            </motion.p>
            <motion.div
              variants={fadeIn}
              className="flex flex-col sm:flex-row gap-4 pt-2"
            >
              <Button className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold h-13 px-7" size="lg" asChild>
                <Link href="/commercial-quote">
                  Request Commercial Site Assessment <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-white bg-white/10 border-white/25 hover:bg-white hover:text-slate-950 h-13 px-7" asChild>
                <Link href="tel:780-686-6324" className="flex items-center">
                  <Phone className="mr-2 h-5 w-5" />
                  Call 780-686-6324
                </Link>
              </Button>
            </motion.div>
            <motion.p variants={fadeIn} className="text-sm text-slate-300 pt-2">
              Serving commercial facilities in{' '}
              <Link href="/service-areas/edmonton" className="font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-4">
                Edmonton
              </Link>{' '}
              and{' '}
              <Link href="/service-areas/st-albert" className="font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-4">
                St. Albert
              </Link>
              , with surrounding Alberta availability reviewed during the bid process.
            </motion.p>
          </div>
        </motion.div>
      </motion.div>

      {/* Compliance Strip */}
      <section className="relative z-20 -mt-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-border/60 bg-card/95 p-6 sm:p-8 shadow-soft backdrop-blur-xl">
          <div className="flex flex-col lg:flex-row gap-6 lg:items-center justify-between">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
                <HardHat className="h-3.5 w-3.5" />
                <span>Compliance & Safety</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Built for Commercial Vendor Approval
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 flex-1 max-w-3xl">
              {complianceItems.map((item) => (
                <div key={item} className="flex items-start gap-2.5 rounded-2xl border border-border/50 bg-muted/30 p-3.5 text-sm font-medium">
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mechanical Systems Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <motion.div variants={fadeIn} className="max-w-3xl mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            <Factory className="h-3.5 w-3.5" />
            <span>Commercial Mechanical Scope</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            We Speak the Language of Commercial Mechanical Systems
          </h2>
          <p className="text-muted-foreground text-lg">
            Your bid is scoped around equipment count, access, duct configuration, contamination level, tenant constraints, documentation requirements, and scheduling windows—not residential furnace pricing.
          </p>
        </motion.div>

        <motion.div
          variants={fadeIn}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6"
        >
          {mechanicalSystems.map((system) => (
            <Card key={system.title} className="bg-card border-border/60 hover:shadow-lg hover:border-primary/30 transition-all rounded-3xl">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                  <Wind className="h-5 w-5" />
                </div>
                <CardTitle className="text-xl">{system.title}</CardTitle>
                <CardDescription className="leading-relaxed">
                  {system.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </motion.div>
      </motion.section>


      {/* Specialized Commercial Service Pages */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">Specialized Commercial Scopes</p>
          <h2 className="text-3xl font-bold tracking-tight">Commercial Services by Mechanical System</h2>
          <p className="text-muted-foreground mt-2">Review scope details, documentation expectations, and bid inputs for specialized commercial service pages.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            ["RTU & MUA Cleaning", "/services/commercial/rtu-mua-cleaning"],
            ["Condo Dryer Vents", "/services/commercial/condo-dryer-vent-cleaning"],
            ["High-Bay Dusting", "/services/commercial/high-bay-dusting"],
            ["Parkade Exhaust", "/services/commercial/parkade-exhaust-cleaning"],
            ["Commercial Coil Cleaning", "/services/commercial/coil-cleaning"],
          ].map(([label, href]) => (
            <Link key={href} href={href} className="rounded-2xl border border-border/60 bg-card p-4 text-sm font-bold shadow-soft transition-colors hover:border-primary/40 hover:text-primary">
              {label}
            </Link>
          ))}
        </div>
      </section>

      {/* Deliverables Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="bg-muted/40 border-y border-border/50 py-20"
      >
        <motion.div
          variants={fadeIn}
          className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
        >
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Close-Out Deliverables</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Documentation That Helps You Close the File
            </h2>
            <p className="text-muted-foreground text-lg">
              Commercial buyers do not just need clean ducts—they need proof, scheduling control, and repeatable reporting for stakeholders.
            </p>
          </div>

          <motion.div
            variants={fadeIn}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {deliverables.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-3xl border border-border/60 bg-card p-7 shadow-soft">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </motion.section>

      {/* Commercial Proof Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <motion.div variants={fadeIn} className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 rounded-3xl bg-slate-950 p-7 sm:p-9 text-white shadow-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-sky-300 mb-5">
              <FileText className="h-3.5 w-3.5" />
              <span>Proof Before You Commit</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
              See Exactly What Your Close-Out File Can Look Like
            </h2>
            <p className="text-slate-300 leading-relaxed mb-6">
              Review a transparent sample report and certificate template before requesting a bid. The sample uses placeholders because it is a template—not a fabricated project case study.
            </p>
            <div className="space-y-3 mb-7">
              {[
                "Scope-of-work and verification summary",
                "Timestamped before-and-after photo appendix structure",
                "Completion certificate contents",
                "Exceptions, limitations, and maintenance recommendations",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button className="rounded-full bg-white text-slate-950 hover:bg-slate-100" asChild>
                <Link href="/commercial-close-out-sample">
                  View Sample Report
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" className="rounded-full border-white/25 bg-white/10 text-white hover:bg-white hover:text-slate-950" asChild>
                <a href="/provent-commercial-close-out-sample.pdf" download>
                  Download PDF
                </a>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-5">
            <div className="rounded-3xl border border-amber-500/20 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-1 text-amber-500 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="font-bold text-lg">4.9-star Google rating across 99+ public reviews</p>
                <p className="text-sm text-muted-foreground">Real public feedback from residential, small-business, and multi-unit clients.</p>
              </div>
              <BadgeCheck className="h-10 w-10 text-amber-500 shrink-0" />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {commercialProof.map((review) => (
                <div key={review.author} className="rounded-3xl border border-border/60 bg-card p-6 shadow-soft flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-amber-400 mb-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/90 italic mb-5">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>
                  <div className="border-t border-border/50 pt-4">
                    <p className="font-bold">{review.author}</p>
                    <p className="text-xs text-muted-foreground">{review.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* Process Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <motion.div variants={fadeIn} className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <BadgeCheck className="h-3.5 w-3.5" />
              <span>Commercial Bid Process</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              A Clear Path From Assessment to Close-Out
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Send building details, photos, mechanical drawings, or a preferred walkthrough window. We scope the system, confirm access and compliance requirements, then issue a written commercial bid.
            </p>
            <Button size="lg" className="rounded-full" asChild>
              <Link href="/commercial-quote">
                Start Commercial Bid Request
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-5">
            {[
              {
                step: "01",
                title: "Scope",
                text: "Building type, square footage, RTU/MUA count, coils, duct access, dryer vent count, and pain points.",
              },
              {
                step: "02",
                title: "Schedule",
                text: "Business-hours, after-hours, weekend, overnight, or phased service windows around tenants and operations.",
              },
              {
                step: "03",
                title: "Report",
                text: "Completion certificate, timestamped photos, invoices, maintenance notes, and compliance documents.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-3xl border border-border/60 bg-card p-6 shadow-soft">
                <span className="text-4xl font-black text-primary/15">{item.step}</span>
                <h3 className="text-xl font-bold mt-4 mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.section>

      {/* Industries + CTA Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={stagger}
        className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <motion.div variants={fadeIn} className="rounded-3xl bg-gradient-to-br from-proventblue via-slate-900 to-slate-950 p-8 sm:p-12 text-white shadow-2xl">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Ready for a Commercial Bid Your Board, Insurer, or Procurement Team Can Approve?
              </h2>
              <p className="text-slate-200 text-lg max-w-3xl">
                Tell us about your building systems, access constraints, service window, and reporting requirements. We will respond with next steps for a walkthrough, photo review, or written commercial quote.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  "Property Managers",
                  "Condo Boards",
                  "General Contractors",
                  "Retail Facilities",
                  "Warehouses",
                  "Schools & Institutions",
                ].map((industry) => (
                  <span key={industry} className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-sky-100">
                    {industry}
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-3">
              <Button size="lg" className="rounded-full bg-white text-slate-950 hover:bg-slate-100 font-bold h-13" asChild>
                <Link href="/commercial-quote">
                  Request Site Assessment
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-white/25 bg-white/10 text-white hover:bg-white hover:text-slate-950 h-13" asChild>
                <a href="tel:780-686-6324">
                  <Phone className="mr-2 h-4 w-4" />
                  Call 780-686-6324
                </a>
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.section>
    </div>
  );
}
