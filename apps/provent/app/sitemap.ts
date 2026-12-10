import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://proventservices.ca";

const routes = [
  "",
  "/about",
  "/commercial-close-out-sample",
  "/commercial-quote",
  "/contact",
  "/faqs",
  "/services-quote-form",
  "/service-areas",
  "/service-areas/edmonton",
  "/service-areas/st-albert",
  "/services/air-duct-cleaning",
  "/services/air-duct-cleaning/commercial",
  "/services/air-duct-cleaning/exhaust",
  "/services/air-duct-cleaning/high-dusting",
  "/services/air-duct-cleaning/residential",
  "/services/boiler-cleaning",
  "/services/boiler-cleaning/commercial",
  "/services/boiler-cleaning/maintenance",
  "/services/boiler-cleaning/residential",
  "/services/dryer-vent-cleaning",
  "/services/dryer-vent-cleaning/commercial",
  "/services/dryer-vent-cleaning/residential",
  "/services/system-sanitizing",
  "/services/system-sanitizing/antimicrobial",
  "/services/system-sanitizing/deep-cleaning",
  "/services/system-sanitizing/uv-light",
  "/services/commercial/rtu-mua-cleaning",
  "/services/commercial/condo-dryer-vent-cleaning",
  "/services/commercial/high-bay-dusting",
  "/services/commercial/parkade-exhaust-cleaning",
  "/services/commercial/coil-cleaning",
  "/service-areas/sherwood-park",
  "/service-areas/spruce-grove",
  "/service-areas/leduc",
  "/service-areas/fort-saskatchewan",
  "/service-areas/beaumont",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route.includes("commercial") ? 0.9 : 0.7,
  }));
}
