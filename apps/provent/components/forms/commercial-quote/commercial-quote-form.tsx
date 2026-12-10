"use client";
import { TurnstileField, resetTurnstileWidgets } from "@/components/security/turnstile";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  commercialBuildingTypes,
  commercialQuoteSchema,
  commercialServiceInterests,
  type CommercialQuoteFormData,
} from "@/lib/schemas/commercial-quote";
import { submitCommercialQuote } from "@/lib/actions/commercial-quote";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  FileText,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";

const canadianProvinces = [
  { value: "AB", label: "Alberta" },
  { value: "BC", label: "British Columbia" },
  { value: "MB", label: "Manitoba" },
  { value: "NB", label: "New Brunswick" },
  { value: "NL", label: "Newfoundland and Labrador" },
  { value: "NS", label: "Nova Scotia" },
  { value: "ON", label: "Ontario" },
  { value: "PE", label: "Prince Edward Island" },
  { value: "QC", label: "Quebec" },
  { value: "SK", label: "Saskatchewan" },
  { value: "NT", label: "Northwest Territories" },
  { value: "NU", label: "Nunavut" },
  { value: "YT", label: "Yukon" },
];

const bidIncludes = [
  "Timestamped before-and-after photo report",
  "Certificate of HVAC cleaning completion",
  "After-hours, weekend, or overnight scheduling",
  "Truck-mounted and portable HEPA negative pressure options",
];

export function CommercialQuoteForm() {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CommercialQuoteFormData>({
    resolver: zodResolver(commercialQuoteSchema) as unknown as Resolver<CommercialQuoteFormData>,
    defaultValues: {
      companyName: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      buildingType: undefined,
      squareFootage: "",
      serviceInterests: [],
      rtuCount: "",
      muaCount: "",
      fanCoilCount: "",
      dryerVentCount: "",
      preferredTiming: "Flexible",
      vendorPortalRequirements: "",
      siteAccessNotes: "",
      projectDetails: "",
      address: {
        street: "",
        street2: "",
        city: "",
        province: "AB",
        postalCode: "",
        country: "Canada",
      },
    },
  });

  const formatPhoneNumber = (value: string) => {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;

    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3)}`;
    }
    return `${phoneNumber.slice(0, 3)}-${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
  };

  async function onSubmit(data: CommercialQuoteFormData) {
    setIsLoading(true);
    try {
      const formData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        if (value === undefined || value === null || key === "serviceInterests" || key === "address") {
          return;
        }
        formData.append(key, String(value));
      });

      data.serviceInterests.forEach((service) => {
        formData.append("serviceInterests", service);
      });
      formData.append("address", JSON.stringify(data.address));

      const result = await submitCommercialQuote(formData);
      if (!result.success) {
        throw new Error(result.error || "Failed to submit commercial quote request");
      }

      toast.success(`Commercial bid request ${result.quoteId} submitted. Our team will follow up to schedule a site assessment.`);
      if (result.warning) {
        toast.warning("Your request was saved, but one or more notification channels need attention.");
      }
      form.reset();
    } catch (error) {
      console.error("Error submitting commercial quote:", error);
      toast.error(error instanceof Error ? error.message : "Failed to submit form");
    } finally {
      resetTurnstileWidgets();
      setIsLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-8">
              {/* Step 1: Building Profile */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8 shadow-soft space-y-6">
                <div className="flex items-center gap-3.5 border-b border-border/50 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Step 1 of 4
                    </span>
                    <h2 className="text-xl font-bold">Building Profile</h2>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company / Property Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Example Property Management Ltd." className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="buildingType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Building Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder="Select building type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {commercialBuildingTypes.map((type) => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="squareFootage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Approximate Building Square Footage</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 24,000 sq. ft." className="h-11 rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Step 2: Mechanical Scope */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8 shadow-soft space-y-6">
                <div className="flex items-center gap-3.5 border-b border-border/50 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Factory className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Step 2 of 4
                    </span>
                    <h2 className="text-xl font-bold">Mechanical Systems & Scope</h2>
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="serviceInterests"
                  render={() => (
                    <FormItem>
                      <FormLabel>Systems or Services to Include in the Bid</FormLabel>
                      <div className="grid sm:grid-cols-2 gap-3 pt-1">
                        {commercialServiceInterests.map((service) => (
                          <FormField
                            key={service}
                            control={form.control}
                            name="serviceInterests"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-2xl border border-border/50 bg-muted/30 p-3.5">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(service)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        field.onChange([...(field.value ?? []), service]);
                                      } else {
                                        field.onChange((field.value ?? []).filter((value) => value !== service));
                                      }
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-sm font-medium leading-snug cursor-pointer">
                                  {service}
                                </FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="rtuCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>RTU Count</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="e.g. 4" className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="muaCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>MUA Count</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="e.g. 2" className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="fanCoilCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fan Coil Count</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="e.g. 18" className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dryerVentCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dryer Vent Count</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="e.g. 36" className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="siteAccessNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Roof, Lift, Parkade, or Tenant Access Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell us about roof access, ceiling heights, lift requirements, security escorts, parkade clearance, occupied suites, or equipment locations..."
                          className="resize-none rounded-xl min-h-[96px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Step 3: Scheduling & Compliance */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8 shadow-soft space-y-6">
                <div className="flex items-center gap-3.5 border-b border-border/50 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Step 3 of 4
                    </span>
                    <h2 className="text-xl font-bold">Scheduling & Compliance Requirements</h2>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="preferredTiming"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preferred Service Window</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue placeholder="Select timing" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Business hours">Business hours</SelectItem>
                            <SelectItem value="After hours">After hours</SelectItem>
                            <SelectItem value="Weekend">Weekend</SelectItem>
                            <SelectItem value="Overnight">Overnight</SelectItem>
                            <SelectItem value="Flexible">Flexible / recommend best window</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="vendorPortalRequirements"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vendor Portal or Insurance Requirements</FormLabel>
                        <FormControl>
                          <Input placeholder="ISNetworld, Avetta, ComplyWorks, COI, WCB letter..." className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground/85 leading-relaxed">
                    WCB clearance documentation, commercial liability certificates, safety-training records, and vendor-portal onboarding details can be coordinated with your formal bid package.
                  </p>
                </div>
              </div>

              {/* Step 4: Contact & Address */}
              <div className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8 shadow-soft space-y-6">
                <div className="flex items-center gap-3.5 border-b border-border/50 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Step 4 of 4
                    </span>
                    <h2 className="text-xl font-bold">Contact & Service Address</h2>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Jane" className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Doe" className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="jane@example.com" className="h-11 rounded-xl" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="780-686-6324"
                            className="h-11 rounded-xl"
                            onChange={(e) => {
                              const formattedValue = formatPhoneNumber(e.target.value);
                              field.onChange(formattedValue);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4 pt-2 border-t border-border/40">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>Building / Service Location</span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <FormField
                        control={form.control}
                        name="address.street"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Street Address</FormLabel>
                            <FormControl>
                              <Input placeholder="123 Main Street" className="h-11 rounded-xl" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="address.street2"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Suite / Bay (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Bay 4" className="h-11 rounded-xl" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="address.city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="Edmonton" className="h-11 rounded-xl" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="address.province"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Province</FormLabel>
                          <FormControl>
                            <Select onValueChange={field.onChange} value={field.value || "AB"}>
                              <SelectTrigger className="h-11 rounded-xl">
                                <SelectValue placeholder="Select province" />
                              </SelectTrigger>
                              <SelectContent>
                                {canadianProvinces.map((province) => (
                                  <SelectItem key={province.value} value={province.value}>
                                    {province.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="address.postalCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Postal Code</FormLabel>
                          <FormControl>
                            <Input placeholder="T8N 4B3" className="h-11 rounded-xl" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="projectDetails"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Details, Pain Points, or Bid Deadline</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell us what you need cleaned, tenant constraints, insurance or fire-code deadlines, previous service history, and whether you need a phased or recurring maintenance plan..."
                          className="resize-none rounded-xl min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Right Column: Bid Expectations */}
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
              <div className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8 shadow-soft space-y-6">
                <div className="flex items-center justify-between border-b border-border/50 pb-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Commercial Close-Out
                    </span>
                    <h3 className="text-xl font-bold">Every Bid Is Built for Approval</h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                </div>

                <ul className="space-y-3.5 text-sm">
                  {bidIncludes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-foreground/90 font-medium">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="rounded-2xl bg-muted/50 p-4 border border-border/50">
                  <div className="flex items-center gap-2 font-semibold text-sm mb-2">
                    <ClipboardCheck className="h-4 w-4 text-primary" />
                    <span>What happens next?</span>
                  </div>
                  <ol className="space-y-2 text-xs text-muted-foreground list-decimal list-inside">
                    <li>We review your mechanical scope and access notes.</li>
                    <li>A specialist confirms the site assessment or photo-document review.</li>
                    <li>You receive a written commercial bid with compliance documentation.</li>
                  </ol>
                </div>

                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                  <div className="flex items-center gap-2 font-semibold text-sm mb-1.5">
                    <FileText className="h-4 w-4 text-primary" />
                    <span>Need documentation proof?</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">
                    Review the sample commercial close-out report and completion certificate template before submitting.
                  </p>
                  <a href="/commercial-close-out-sample" className="text-xs font-bold text-primary hover:underline">
                    View sample report →
                  </a>
                </div>

                <TurnstileField />
        <Button
                  type="submit"
                  size="lg"
                  disabled={isLoading}
                  className="w-full rounded-xl h-13 text-base font-bold shadow-md"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Bid Request...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Request Commercial Site Assessment
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>
              </div>

              <div className="rounded-2xl border border-border/60 bg-muted/30 p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Need a fast answer?
                  </p>
                  <p className="text-sm font-bold mt-0.5">Call 780-686-6324</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-full" asChild>
                  <a href="tel:780-686-6324">
                    <Phone className="mr-1.5 h-3.5 w-3.5 text-primary" />
                    Call Now
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Form>
    </motion.div>
  );
}
