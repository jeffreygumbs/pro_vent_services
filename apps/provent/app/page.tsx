"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Wind,
  Flame,
  Gauge,
  ShieldCheck,
  ArrowRight,
  Phone,
  CheckCircle2,
  Sparkles,
  Star,
  Award,
  Leaf,
  Calculator,
  CalendarCheck,
  Building2,
  Home,
  ClipboardCheck,
  FileText,
  HardHat,
  Factory,
  Truck,
  CalendarClock,
  BadgeCheck,
} from "lucide-react";

const services = [
  {
    title: "Air Duct & HVAC Cleaning",
    badge: "Most Popular",
    description:
      "High-pressure power-whip duct cleaning that removes built-up dust, allergens, and debris to restore peak airflow in homes and commercial buildings.",
    href: "/services/air-duct-cleaning",
    icon: Wind,
    highlights: ["Residential furnaces & main trunks", "Commercial RTUs, MUAs & fan coils", "Truck-mounted & portable HEPA"],
  },
  {
    title: "Dryer Vent Cleaning",
    badge: "Fire Prevention",
    description:
      "Eliminate hazardous lint accumulation, shorten drying cycles, and protect homes, condos, and multi-unit buildings from dryer vent fires.",
    href: "/services/dryer-vent-cleaning",
    icon: Flame,
    highlights: ["Multi-story & roof access", "Multi-unit condo programs", "Airflow verification"],
  },
  {
    title: "Boiler Cleaning & Tuning",
    badge: "Efficiency",
    description:
      "Scale and sediment removal, heat exchanger cleaning, and safety testing for residential and commercial boilers.",
    href: "/services/boiler-cleaning",
    icon: Gauge,
    highlights: ["Heat exchanger descaling", "Burner optimization", "Annual maintenance plans"],
  },
  {
    title: "BioClean System Sanitizing",
    badge: "BioClean",
    description:
      "Eco-friendly, hypoallergenic BioClean antimicrobial sanitization and optional UV-C purification for residential and commercial HVAC systems.",
    href: "/services/system-sanitizing",
    icon: ShieldCheck,
    highlights: ["BioClean antimicrobial treatment", "UV-C light options", "Non-toxic & fragrance-free"],
  },
];

const complianceStats = [
  { value: "WCB", label: "Clearance Documentation Supported", icon: ShieldCheck },
  { value: "COI", label: "Liability Certificate Coordination", icon: BadgeCheck },
  { value: "BioClean", label: "Antimicrobial Treatment Option", icon: Leaf },
  { value: "After-Hours", label: "Commercial Scheduling Options", icon: Phone },
];

const safetyBadges = [
  "WCB Clearance Letters",
  "Certificates of Insurance",
  "Safety Training Records",
  "Vendor Portal Onboarding",
  "ISNetworld / Avetta Support",
  "ComplyWorks / ContractorCheck Support",
];

const processSteps = [
  {
    step: "01",
    title: "Choose Your Path",
    description:
      "Homeowners get transparent instant pricing. Property managers and facility teams start with a commercial scope, access, and compliance review.",
    icon: Calculator,
  },
  {
    step: "02",
    title: "Book or Assess",
    description:
      "Select live residential availability online, or schedule a commercial walkthrough / photo-document review for a formal written bid.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Clean, Document & Report",
    description:
      "Experienced technicians complete the work with negative pressure equipment and provide the documentation your maintenance file needs.",
    icon: ClipboardCheck,
  },
];

const quickAnswers = [
  {
    question: "How much does duct cleaning cost in Edmonton and St. Albert?",
    answer: "Residential duct cleaning starts at $320 + GST for an 800–1,500 sq. ft. home. Pricing increases by home size, with common 1,500–2,500 sq. ft. homes estimated at $380–$420 + GST before optional add-ons.",
  },
  {
    question: "What is included in a residential duct cleaning quote?",
    answer: "The residential package includes unlimited supply and return vents, main trunk lines, and one residential furnace. Optional dryer vent cleaning, additional furnaces, air conditioning, HRV, central vacuum, and BioClean sanitization can be added during the instant estimate.",
  },
  {
    question: "How long does residential duct cleaning take?",
    answer: "A typical residential furnace and duct cleaning takes approximately 2–4 hours, depending on square footage, furnace count, system access, and optional add-on services.",
  },
  {
    question: "How often should air ducts be cleaned?",
    answer: "A common industry guideline is every 2–4 years, or sooner after renovations, heavy dust, pets, allergies, smoke exposure, or visible contamination.",
  },
];

const commercialDeliverables = [
  {
    title: "Timestamped Photo Reports",
    description:
      "Before-and-after documentation of main trunks, coils, rooftop units, dryer vents, and problem areas delivered as a digital PDF close-out.",
    icon: FileText,
  },
  {
    title: "Certificate of Completion",
    description:
      "Official HVAC cleaning documentation for condo boards, insurance files, maintenance logs, and fire-code compliance records.",
    icon: ClipboardCheck,
  },
  {
    title: "After-Hours Scheduling",
    description:
      "Evening, weekend, and phased scheduling options that reduce disruption for tenants, retail customers, office staff, and operations.",
    icon: CalendarClock,
  },
  {
    title: "High-Rise HEPA Capability",
    description:
      "Truck-mounted negative pressure rigs plus commercial portable HEPA units for multi-story buildings where truck hoses cannot reach.",
    icon: Truck,
  },
];

const testimonials = [
  {
    content:
      "Marco was very friendly and thorough. Explained everything he was doing. Reasonably priced and no surprise charges!",
    author: "Robin",
    role: "Small Business Owner",
    rating: 5,
  },
  {
    content:
      "I just wanted to say how much I appreciate the excellent quality of work done by your staff. Without worry, I know that I will have a clean home to come home to after you are finished. It isn't often that you will have a service provider perform the tasks you hired them for and have the job done well.",
    author: "Ian A. Johnson",
    role: "Homeowner",
    rating: 5,
  },
  {
    content:
      "Ourselves and three others used Marco to clean the ducts and dryer vents in our condo site in Oxford. We were getting dust on the surface of our tables and floor; after Marco did his job, no more dust. The other people here are also very happy with his work.",
    author: "Kathy Hammett",
    role: "Multi-Unit Condo Client",
    rating: 5,
  },
];

export default function HomePage() {
  const [quotePath, setQuotePath] = useState<"residential" | "commercial">("residential");

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden">
        <Image
          src="/homepage-hero.jpeg"
          alt="Pro-Vent Services - Professional HVAC & Air Duct Cleaning"
          fill
          className="object-cover scale-105 transition-transform duration-1000"
          priority
          quality={95}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/82 to-slate-900/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-sky-500/20 via-transparent to-transparent" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-7 space-y-6 min-w-0"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs sm:text-sm font-medium text-sky-200 backdrop-blur-md">
                <Sparkles className="h-4 w-4 text-sky-400" />
                <span>Residential & Commercial HVAC Cleaning Across Alberta</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight text-white leading-[1.08]">
                Duct Cleaning for Edmonton & St. Albert Homes.{" "}
                <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-white bg-clip-text text-transparent">
                  Documented HVAC Cleaning
                </span>{" "}
                for Commercial Buildings.
              </h1>

              <p className="text-lg sm:text-xl text-slate-200/90 max-w-2xl leading-relaxed">
                Instant residential pricing online, plus compliance-ready commercial bids for offices, condos, warehouses, retail spaces, RTUs, MUAs, fan coils, exhaust systems, and multi-unit dryer vents.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 pt-2 max-w-2xl">
                <Button
                  size="lg"
                  className="rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-7 h-14 text-base shadow-lg shadow-sky-500/25"
                  asChild
                >
                  <Link href="/services-quote-form">
                    <Home className="mr-2 h-5 w-5" />
                    Instant Residential Quote
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full border-white/25 bg-white/10 text-white hover:bg-white hover:text-slate-950 h-14 px-7 text-base backdrop-blur-md"
                  asChild
                >
                  <Link href="/commercial-quote">
                    <Building2 className="mr-2 h-5 w-5" />
                    Request Commercial Bid
                  </Link>
                </Button>
              </div>

              <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl border-t border-white/15 text-white/85">
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>WCB Documentation Support</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>Insurance Documentation Support</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>After-Hours Scheduling</span>
                </div>
              </div>
            </motion.div>

            {/* Right Interactive Quote Path Card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="lg:col-span-5 min-w-0"
            >
              <div className="rounded-3xl border border-white/15 bg-slate-900/75 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl text-white space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                      Choose Your Quote Path
                    </span>
                    <h2 className="text-xl font-bold mt-0.5">
                      Residential or Commercial?
                    </h2>
                  </div>
                  <div className="h-11 w-11 rounded-2xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300">
                    <Calculator className="h-5 w-5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white/5 p-1.5 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setQuotePath("residential")}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${quotePath === "residential" ? "bg-sky-500 text-slate-950 shadow-lg" : "text-slate-300 hover:bg-white/10"}`}
                  >
                    <Home className="inline-block mr-1.5 h-4 w-4" />
                    Residential
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuotePath("commercial")}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${quotePath === "commercial" ? "bg-sky-500 text-slate-950 shadow-lg" : "text-slate-300 hover:bg-white/10"}`}
                  >
                    <Building2 className="inline-block mr-1.5 h-4 w-4" />
                    Commercial
                  </button>
                </div>

                {quotePath === "residential" ? (
                  <div className="space-y-5">
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 border border-white/10">
                        <span className="text-slate-200">800 – 1,500 sq. ft. Home</span>
                        <span className="font-bold text-sky-300">$320 + GST</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 border border-white/10">
                        <span className="text-slate-200">1,500 – 2,500 sq. ft. Home</span>
                        <span className="font-bold text-sky-300">$380 – $420 + GST</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 border border-white/10">
                        <span className="text-slate-200">Dryer Vent Cleaning Add-On</span>
                        <span className="font-bold text-sky-300">From $45 + GST</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 border border-white/10">
                        <span className="text-slate-200">BioClean System Sanitizer</span>
                        <span className="font-bold text-sky-300">$45 + GST</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
                      <span className="font-bold">Unlimited vents included.</span> No vent-count pricing, no environmental fees, and no surprise charges in your residential duct cleaning estimate.
                    </div>

                    <Button
                      size="lg"
                      className="w-full rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-bold h-12"
                      asChild
                    >
                      <Link href="/services-quote-form">
                        Customize Your Exact Quote & Book
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="space-y-3 text-sm">
                      {[
                        "RTUs, MUAs, fan coils & reheat coils",
                        "Parkade exhausts & kitchen exhaust ducts",
                        "Multi-unit condo dryer vent programs",
                        "High-bay warehouse dusting & sanitizing",
                      ].map((item) => (
                        <div key={item} className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 border border-white/10">
                          <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
                          <span className="text-slate-100 font-medium">{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-sky-400/20 bg-sky-400/10 p-4 text-sm text-sky-100">
                      Commercial pricing is scoped by system count, access, square footage, scheduling constraints, and documentation requirements—not residential furnace count.
                    </div>

                    <Button
                      size="lg"
                      className="w-full rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-bold h-12"
                      asChild
                    >
                      <Link href="/commercial-quote">
                        Request Commercial Site Assessment
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Commercial Compliance Trust Strip */}
      <section className="relative z-20 -mt-10 container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border/60 bg-card/95 p-6 sm:p-8 shadow-soft backdrop-blur-xl space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                <HardHat className="h-3.5 w-3.5" />
                <span>Commercial Compliance & Safety</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Built for Approved Vendor Lists
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {safetyBadges.map((badge) => (
                <span key={badge} className="rounded-full border border-border/60 bg-muted/40 px-3 py-1.5 text-xs font-semibold text-foreground/85">
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {complianceStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex items-center gap-4 p-2">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground font-medium">
                      {stat.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs sm:text-sm text-muted-foreground border-t border-border/50 pt-4">
            ISNetworld, Avetta, ComplyWorks, ContractorCheck, certificates of insurance, and WCB clearance letters can be coordinated when required by your procurement or property-management process.
          </p>
        </div>
      </section>


      {/* AEO Quick Answers */}
      <section className="py-16 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">Quick answers about duct cleaning</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Duct Cleaning Cost, Timing, and What Is Included
            </h2>
            <p className="text-muted-foreground mt-3">
              Direct answers for homeowners comparing duct cleaning prices and service scope in Edmonton, St. Albert, and surrounding Alberta communities.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {quickAnswers.map((item) => (
              <article key={item.question} className="rounded-3xl border border-border/60 bg-card p-6 shadow-soft">
                <h3 className="text-xl font-bold tracking-tight mb-3">{item.question}</h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Short answer:</strong> {item.answer}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Services Bento Grid */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                <span>Specialized HVAC Care</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Complete Indoor Air & Ventilation Solutions
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg">
                Engineered for homeowners, property managers, and commercial facilities seeking measurable improvements in air quality, fire safety, and system longevity.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" className="rounded-full self-start md:self-auto" asChild>
                <Link href="/services-quote-form">
                  Residential Pricing
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button className="rounded-full self-start md:self-auto" asChild>
                <Link href="/commercial-quote">
                  Commercial Bid
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border/60 bg-card p-8 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-7 w-7" />
                      </div>
                      <span className="rounded-full bg-secondary px-3.5 py-1 text-xs font-semibold text-secondary-foreground">
                        {service.badge}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold tracking-tight mb-3 group-hover:text-primary transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                      {service.description}
                    </p>

                    <ul className="space-y-2.5 mb-8">
                      {service.highlights.map((item) => (
                        <li key={item} className="flex items-center gap-2.5 text-sm font-medium text-foreground/90">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-border/50 flex items-center justify-between">
                    <Link
                      href={service.href}
                      className="inline-flex items-center text-sm font-semibold text-primary hover:underline"
                    >
                      Explore Service Details
                      <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link
                      href={service.title.includes("Air Duct") ? "/commercial-quote" : "/services-quote-form"}
                      className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {service.title.includes("Air Duct") ? "Commercial Bid →" : "Book Now →"}
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Commercial Deliverables Section */}
      <section className="py-24 bg-muted/40 border-y border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-start mb-12">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                <Factory className="h-3.5 w-3.5" />
                <span>Commercial Deliverables & Reporting</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Commercial Buyers Need More Than Clean Ducts
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg max-w-3xl">
                Pro-Vent closes out every commercial project with the documentation, scheduling flexibility, and access capability property managers need to satisfy boards, insurers, auditors, and tenants.
              </p>
            </div>
            <div className="lg:col-span-5 lg:justify-self-end">
              <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <ShieldCheck className="h-6 w-6 text-primary" />
                  <h3 className="font-bold text-lg">Procurement-Ready Paperwork</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  WCB clearance, liability certificates, safety training records, vendor onboarding details, and close-out reports can be packaged with your commercial quote or completion file.
                </p>
                <Button variant="outline" size="sm" className="mt-4 rounded-full" asChild>
                  <Link href="/commercial-close-out-sample">
                    View Sample Close-Out Report
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
            {commercialDeliverables.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="rounded-3xl border border-border/60 bg-card p-7 shadow-soft"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works / Process Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <span>Simple 3-Step Workflow</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              One Team. Two Clear Quote Paths.
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg">
              Homeowners get instant transparent pricing. Commercial clients get scoped bids, scheduling coordination, and documentation.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {processSteps.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  className="relative rounded-3xl border border-border/60 bg-card p-8 shadow-soft"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-4xl font-black text-primary/15">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Pro-Vent Split Feature Section */}
      <section className="py-24 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                <span>The Pro-Vent Standard</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                Truck-Mounted Power. Portable HEPA Reach. Commercial-Grade Reporting.
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
                Our team pairs high-powered negative pressure equipment with power-whip agitation, commercial portable HEPA units, and eco-safe BioClean sanitization. That means we can service residential furnaces, rooftop units, make-up air units, fan coil and reheat coils, parkade exhausts, commercial kitchen exhaust ducts, high-bay warehouses, and multi-unit condo dryer vents.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                {[
                  "Power-Whip Agitation Tools",
                  "BioClean Antimicrobial Treatment",
                  "NADCA-Aligned Protocols",
                  "Before / After Close-Out Reports",
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-3 rounded-xl border border-border/50 bg-card p-3.5"
                  >
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                    <span className="text-sm font-semibold">{point}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="relative h-[440px] sm:h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl border border-border/60">
                <Image
                  src="/images/hvac-service.jpeg"
                  alt="Pro-Vent HVAC Technician Performing Duct Cleaning"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/15 bg-slate-900/80 p-5 backdrop-blur-xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                        Eco & Human Friendly
                      </p>
                      <p className="text-sm sm:text-base font-bold mt-0.5">
                        BioClean Antimicrobial Treatment
                      </p>
                    </div>
                    <Leaf className="h-8 w-8 text-sky-400 shrink-0" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <span>Client Feedback</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Trusted by Homeowners & Businesses
            </h2>
            <p className="text-muted-foreground">
              Real feedback from residential and commercial clients who trust Pro-Vent Services.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
              <Star className="h-4 w-4 fill-current" />
              <span>4.9-star Google rating across 99+ public reviews</span>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="flex flex-col justify-between rounded-3xl border border-border/60 bg-card p-8 shadow-soft"
              >
                <div>
                  <div className="flex items-center gap-1 mb-5 text-amber-400">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-foreground/90 leading-relaxed mb-6 italic">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>
                </div>
                <div className="border-t border-border/50 pt-4">
                  <div className="font-bold text-foreground">{testimonial.author}</div>
                  <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 bg-muted/30 border-t border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-proventblue via-slate-900 to-slate-950 p-10 sm:p-16 text-center text-white shadow-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-sky-400/20 via-transparent to-transparent" />
            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-200">
                <Award className="h-4 w-4" />
                <span>Residential Speed. Commercial Accountability.</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                Ready to Schedule Your Service or Commercial Assessment?
              </h2>
              <p className="text-lg sm:text-xl text-slate-200 max-w-2xl mx-auto">
                Get instant residential pricing online, or request a commercial bid built around your building systems, compliance requirements, and preferred service window.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
                <Button
                  size="lg"
                  className="rounded-full bg-white text-slate-950 hover:bg-slate-100 font-bold px-8 h-14"
                  asChild
                >
                  <Link href="/services-quote-form">
                    Build Residential Quote
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white hover:text-slate-950 px-8 h-14"
                  asChild
                >
                  <Link href="/commercial-quote">
                    <Building2 className="mr-2 h-5 w-5" />
                    Request Commercial Bid
                  </Link>
                </Button>
              </div>
              <div className="pt-2">
                <a href="tel:780-686-6324" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white transition-colors">
                  <Phone className="h-4 w-4" />
                  Prefer to talk? Call 780-686-6324
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
