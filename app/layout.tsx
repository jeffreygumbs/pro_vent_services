import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import AuthProvider from "@/components/providers/auth-provider";
import { LocalBusinessSchema } from "@/components/seo/local-business-schema";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://proventservices.ca";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Duct Cleaning Edmonton & St. Albert | Pro-Vent Services",
  description:
    "Transparent duct cleaning prices for Edmonton and St. Albert homes, plus commercial HVAC bids for offices, condos, warehouses, RTUs, MUAs, fan coils, dryer vents, boilers, and sanitization.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Pro-Vent Services",
    title: "Duct Cleaning Edmonton & St. Albert | Pro-Vent Services",
    description:
      "Transparent residential duct cleaning prices and commercial HVAC bids across Edmonton, St. Albert, and surrounding Alberta communities.",
    locale: "en_CA",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.className, "antialiased min-h-screen flex flex-col")}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LocalBusinessSchema />
          <Navbar />
          <AuthProvider>
            <main className="flex-1">{children}</main>
          </AuthProvider>
          <Footer />
          <Toaster />
          <SonnerToaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
