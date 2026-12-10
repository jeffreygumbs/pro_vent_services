"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icons } from "@/components/ui/icons";
import Link from "next/link";
import Image from "next/image";
import { authClient } from "@/lib/auth/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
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

const personalInfoSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
});

const contactInfoSchema = z.object({
  phone: z.string().min(10, "Please enter a valid phone number"),
  address: z.string().min(5, "Please enter your full address"),
  city: z.string().min(2, "Please enter your city"),
  province: z.string().min(2, "Please select your province"),
  postalCode: z.string().min(6, "Please enter a valid postal code"),
});

const accountInfoSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function SignUpPage() {
  const [step, setStep] = useState(1);
  const formDataRef = useRef<Record<string, string>>({});
  const [signupComplete, setSignupComplete] = useState(false);
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const personalInfoForm = useForm<z.infer<typeof personalInfoSchema>>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
    },
  });

  const contactInfoForm = useForm<z.infer<typeof contactInfoSchema>>({
    resolver: zodResolver(contactInfoSchema),
    defaultValues: {
      phone: "",
      address: "",
      city: "",
      province: "",
      postalCode: "",
    },
  });

  const accountInfoForm = useForm<z.infer<typeof accountInfoSchema>>({
    resolver: zodResolver(accountInfoSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmitPersonalInfo = (data: z.infer<typeof personalInfoSchema>) => {
    formDataRef.current = { ...formDataRef.current, ...data };
    setStep(2);
  };

  const onSubmitContactInfo = (data: z.infer<typeof contactInfoSchema>) => {
    formDataRef.current = { ...formDataRef.current, ...data };
    setStep(3);
  };

  const onSubmitAccountInfo = async (data: z.infer<typeof accountInfoSchema>) => {
    setIsLoading(true);

    try {
      const full = formDataRef.current;
      const { data: res, error } = await authClient.signUp.email({
        email: full.email,
        name: `${full.firstName || ""} ${full.lastName || ""}`.trim(),
        password: data.password,
        callbackURL: `${window.location.origin}/auth/signin`,
        phone: full.phone,
        address: full.address,
        city: full.city,
        province: full.province,
        postalCode: full.postalCode,
      } as Parameters<typeof authClient.signUp.email>[0]);

      if (error || !res) {
        throw new Error(error?.message || "Failed to create account");
      }

      setVerificationRequired(!(res as { token?: string | null }).token);
      setSignupComplete(true);
      setStep(0);
    } catch (error) {
      console.error("Error creating account:", error);
      accountInfoForm.setError("root", {
        type: "manual",
        message: error instanceof Error ? error.message : "Could not create account",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container relative min-h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
        <div className="absolute inset-0">
          <Image
            src="/sign-up.jpg"
            alt="Sign up background"
            fill
            className="object-cover"
            priority
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60"
          />
        </div>
        <div className="relative z-20 flex items-center text-lg font-medium">
          <Link href="/">Pro-Vent Services</Link>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative z-20 mt-auto"
        >
          <blockquote className="space-y-2">
            <p className="text-lg">
              &ldquo;Join our community of satisfied customers and experience professional HVAC services.&rdquo;
            </p>
            <footer className="text-sm">Pro-Vent Services Team</footer>
          </blockquote>
        </motion.div>
      </div>
      <div className="lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col space-y-2 text-center"
          >
            <h1 className="text-2xl font-semibold tracking-tight">
              Create an account
            </h1>
            <p className="text-sm text-muted-foreground">
              {signupComplete ? "Account created" : `Step ${step} of 3: ${step === 1 ? "Personal Information" : step === 2 ? "Contact Details" : "Account Setup"}`}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid gap-6"
          >
            {signupComplete && (
              <div className="space-y-5 text-center">
                <p className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-foreground">
                  {verificationRequired
                    ? "Your account was created. Check your email for a verification link before signing in."
                    : "Your account was created. You can now sign in."}
                </p>
                <Button asChild className="w-full">
                  <Link href="/auth/signin">Go to sign in</Link>
                </Button>
              </div>
            )}

            {step === 1 && (
              <Form {...personalInfoForm}>
                <form onSubmit={personalInfoForm.handleSubmit(onSubmitPersonalInfo)} className="space-y-4">
                  <FormField
                    control={personalInfoForm.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={personalInfoForm.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={personalInfoForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="john@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button className="w-full" type="submit">
                    Next Step
                  </Button>
                </form>
              </Form>
            )}

            {step === 2 && (
              <Form {...contactInfoForm}>
                <form onSubmit={contactInfoForm.handleSubmit(onSubmitContactInfo)} className="space-y-4">
                  <FormField
                    control={contactInfoForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="(123) 456-7890" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={contactInfoForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Input placeholder="123 Main St" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={contactInfoForm.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="Edmonton" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={contactInfoForm.control}
                    name="province"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Province</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select province" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="AB">Alberta</SelectItem>
                            <SelectItem value="BC">British Columbia</SelectItem>
                            <SelectItem value="MB">Manitoba</SelectItem>
                            <SelectItem value="NB">New Brunswick</SelectItem>
                            <SelectItem value="NL">Newfoundland and Labrador</SelectItem>
                            <SelectItem value="NS">Nova Scotia</SelectItem>
                            <SelectItem value="ON">Ontario</SelectItem>
                            <SelectItem value="PE">Prince Edward Island</SelectItem>
                            <SelectItem value="QC">Quebec</SelectItem>
                            <SelectItem value="SK">Saskatchewan</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={contactInfoForm.control}
                    name="postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Postal Code</FormLabel>
                        <FormControl>
                          <Input placeholder="A1B 2C3" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-4">
                    <Button variant="outline" type="button" onClick={() => setStep(1)}>
                      Previous
                    </Button>
                    <Button className="flex-1" type="submit">
                      Next Step
                    </Button>
                  </div>
                </form>
              </Form>
            )}

            {step === 3 && (
              <Form {...accountInfoForm}>
                <form onSubmit={accountInfoForm.handleSubmit(onSubmitAccountInfo)} className="space-y-4">
                  <FormField
                    control={accountInfoForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input type="password" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={accountInfoForm.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm Password</FormLabel>
                        <FormControl>
                          <Input type="password" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {accountInfoForm.formState.errors.root && (
                    <p className="text-sm font-medium text-destructive">
                      {accountInfoForm.formState.errors.root.message}
                    </p>
                  )}
                  <div className="flex gap-4">
                    <Button variant="outline" type="button" onClick={() => setStep(2)}>
                      Previous
                    </Button>
                    <Button className="flex-1" type="submit" disabled={isLoading}>
                      {isLoading && (
                        <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Create Account
                    </Button>
                  </div>
                </form>
              </Form>
            )}
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="px-8 text-center text-sm text-muted-foreground"
          >
            Already have an account?{" "}
            <Link
              href="/auth/signin"
              className="underline underline-offset-4 hover:text-primary"
            >
              Sign in
            </Link>
          </motion.p>
        </div>
      </div>
    </div>
  );
}
