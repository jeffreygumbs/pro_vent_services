import { Metadata } from "next";
import { CommercialQuoteForm } from "@/components/forms/commercial-quote/commercial-quote-form";
import { Building2, ClipboardCheck, ShieldCheck, CalendarClock } from "lucide-react";

export const metadata: Metadata = {
  title: "Commercial HVAC Cleaning Bid & Site Assessment | Pro-Vent Services",
  description:
    "Request a commercial duct cleaning bid or site assessment for offices, condos, retail, warehouses, RTUs, MUAs, parkade exhausts, kitchen exhaust ducts, and multi-unit dryer vents.",
};

export default function CommercialQuotePage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-16 lg:py-20 border-b border-border/50 bg-gradient-to-b from-primary/10 via-background to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Building2 className="h-3.5 w-3.5" />
            <span>Commercial Bid & Site Assessment</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Request a Commercial HVAC Cleaning Bid
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
            Built for property managers, condo boards, general contractors, and facility teams. Tell us about your building, rooftop units, make-up air units, fan coils, exhaust systems, and preferred service window.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-medium text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>WCB & Liability Documentation</span>
            </div>
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-primary" />
              <span>Photo Report & Completion Certificate</span>
            </div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-primary" />
              <span>After-Hours Scheduling Available</span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <CommercialQuoteForm />
        </div>
      </section>
    </div>
  );
}
