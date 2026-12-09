import { Metadata } from "next";
import Link from "next/link";
import { ServicesQuoteForm } from "@/components/forms/services-quote/services-quote-form";
import { Sparkles, ShieldCheck, Clock, Calculator, Building2, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Instant Residential HVAC Quote & Online Booking | Pro-Vent Services",
  description:
    "Calculate an instant estimate for residential air duct cleaning with unlimited vents included, plus dryer vent cleaning and BioClean sanitization. Book a live appointment slot; commercial bids available separately.",
};

export default function ServicesQuotePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header Banner */}
      <section className="relative py-16 lg:py-20 border-b border-border/50 bg-gradient-to-b from-primary/10 via-background to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Instant Online Estimator & Scheduler</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Instant Residential Service Quote
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Configure your home details below for transparent itemized pricing. Residential duct cleaning includes unlimited vents, with no vent-count or environmental-fee surprises.
          </p>
          <div className="mx-auto max-w-2xl rounded-2xl border border-primary/20 bg-primary/5 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-foreground/85">
                <span className="font-semibold">Commercial building, condo, warehouse, or retail project?</span> Use the commercial bid form so we can scope RTUs, MUAs, access, scheduling, and reporting correctly.
              </p>
            </div>
            <Link href="/commercial-quote" className="inline-flex shrink-0 items-center text-sm font-semibold text-primary hover:underline">
              Commercial Bid
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-medium text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-primary" />
              <span>Real-Time Pricing</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span>Live Calendar Availability</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>No Hidden Fees</span>
            </div>
          </div>
        </div>
      </section>

      {/* Form Container */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <ServicesQuoteForm />
        </div>
      </section>
    </div>
  );
}
