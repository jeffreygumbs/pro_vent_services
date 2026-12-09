const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://proventservices.ca";

const reviews = [
  {
    author: "Robin",
    reviewBody:
      "Marco was very friendly and thorough. Explained everything he was doing. Reasonably priced and no surprise charges!",
  },
  {
    author: "Ian A. Johnson",
    reviewBody:
      "I just wanted to say how much I appreciate the excellent quality of work done by your staff. Without worry, I know that I will have a clean home to come home to after you are finished. It isn't often that you will have a service provider perform the tasks you hired them for and have the job done well.",
  },
  {
    author: "Kathy Hammett",
    reviewBody:
      "Ourselves and three others used Marco to clean the ducts and dryer vents in our condo site in Oxford. We were getting dust on the surface of our tables and floor; after Marco did his job, no more dust. The other people here are also very happy with his work.",
  },
];

const serviceOffers = [
  {
    name: "Residential Air Duct Cleaning",
    path: "/services/air-duct-cleaning/residential",
    description: "Residential furnace, trunk-line, and unlimited supply and return vent cleaning.",
  },
  {
    name: "Commercial Air Duct and HVAC Cleaning",
    path: "/services/air-duct-cleaning/commercial",
    description: "Commercial duct, RTU, MUA, fan coil, parkade exhaust, kitchen exhaust duct, warehouse, and multi-unit dryer vent cleaning.",
  },
  {
    name: "Dryer Vent Cleaning",
    path: "/services/dryer-vent-cleaning",
    description: "Residential, commercial, and multi-unit dryer vent cleaning for fire-risk reduction and airflow improvement.",
  },
  {
    name: "Boiler Cleaning and Maintenance",
    path: "/services/boiler-cleaning",
    description: "Residential and commercial boiler cleaning, descaling, tuning, and maintenance support.",
  },
  {
    name: "BioClean System Sanitizing",
    path: "/services/system-sanitizing",
    description: "Eco-friendly HVAC system sanitization and optional UV-C purification services.",
  },
];

export function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Pro-Vent Services",
        publisher: { "@id": `${siteUrl}/#business` },
      },
      {
        "@type": "HVACBusiness",
        "@id": `${siteUrl}/#business`,
        name: "Pro-Vent Services Inc.",
        url: siteUrl,
        telephone: "+1-780-686-6324",
        email: "info@proventservices.ca",
        priceRange: "$$",
        address: {
          "@type": "PostalAddress",
          streetAddress: "22 Rowland Crescent",
          addressLocality: "St. Albert",
          addressRegion: "AB",
          postalCode: "T8N 4B3",
          addressCountry: "CA",
        },
        areaServed: [
          { "@type": "City", name: "St. Albert" },
          { "@type": "City", name: "Edmonton" },
          { "@type": "AdministrativeArea", name: "Alberta" },
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: "08:00",
            closes: "17:00",
          },
        ],
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          reviewCount: "99",
        },
        review: reviews.map((review) => ({
          "@type": "Review",
          author: { "@type": "Person", name: review.author },
          reviewBody: review.reviewBody,
          reviewRating: {
            "@type": "Rating",
            ratingValue: "5",
            bestRating: "5",
          },
        })),
        makesOffer: serviceOffers.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.name,
            description: service.description,
            url: `${siteUrl}${service.path}`,
            provider: { "@id": `${siteUrl}/#business` },
            areaServed: ["St. Albert", "Edmonton", "Alberta"],
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
