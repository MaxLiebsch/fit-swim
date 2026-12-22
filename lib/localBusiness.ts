import { resolveSiteUrl } from "@/lib/seo";
import type { SiteMetadata } from "@/types/Metadata";
import type { Pricing } from "@/types/Pricing";
import type { TopicPage } from "@/types/TopicPage";

const fallback = {
  email: "info@fit-swim.de",
  streetAddress: "Buschkrugallee 185",
  postalCode: "12359",
  addressLocality: "Berlin",
  addressCountry: "DE",
  founderName: "Robert Sturm",
  founderJobTitle: "Schwimmlehrer und Personaltrainer",
  areaServed: "Berlin",
  description:
    "Professioneller Schwimmunterricht in Berlin für alle Altersgruppen und Schwimmstärken. Verbessern Sie Ihre Technik, bauen Sie Vertrauen und erreichen Sie Ihre Schwimmziele.",
};

function text(value: string | null | undefined, fallbackValue: string) {
  const trimmed = value?.trim();
  return trimmed || fallbackValue;
}

function absoluteUrl(siteUrl: string, value?: string | null) {
  if (!value?.trim()) return undefined;
  try {
    return new URL(value, siteUrl).toString();
  } catch {
    return undefined;
  }
}

export function localBusinessJsonLd(doc?: SiteMetadata | null) {
  const business = doc?.localBusiness;
  const siteName = text(doc?.siteName, "Fit Swim");
  const siteUrl = resolveSiteUrl(doc?.siteUrl);
  const image = absoluteUrl(siteUrl, doc?.ogImage?.url);
  const telephone = business?.telephone?.trim();
  const priceRange = business?.priceRange?.trim();
  const hasGeo =
    typeof business?.latitude === "number" &&
    typeof business?.longitude === "number";
  const openingHours = business?.openingHours
    ?.filter((item) => item.days?.length && item.opens && item.closes)
    .map((item) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: item.days,
      opens: item.opens,
      closes: item.closes,
    }));
  const sameAs = business?.sameAs
    ?.map((item) => item.url?.trim())
    .filter(Boolean);

  return {
    "@type": "LocalBusiness",
    "@id": businessId(siteUrl),
    name: siteName,
    description: text(doc?.description, fallback.description),
    url: siteUrl,
    logo: `${siteUrl}/app-icon.png`,
    ...(image ? { image } : {}),
    email: text(business?.email, fallback.email),
    ...(telephone ? { telephone } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: text(business?.email, fallback.email),
      ...(telephone ? { telephone } : {}),
      url: `${siteUrl}/contact`,
      availableLanguage: ["de", "en"],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: text(business?.streetAddress, fallback.streetAddress),
      postalCode: text(business?.postalCode, fallback.postalCode),
      addressLocality: text(business?.addressLocality, fallback.addressLocality),
      addressCountry: text(business?.addressCountry, fallback.addressCountry),
    },
    ...(hasGeo
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: business?.latitude,
            longitude: business?.longitude,
          },
        }
      : {}),
    ...(priceRange ? { priceRange } : {}),
    ...(openingHours?.length
      ? { openingHoursSpecification: openingHours }
      : {}),
    ...(sameAs?.length ? { sameAs } : {}),
    areaServed: {
      "@type": "City",
      name: text(business?.areaServed, fallback.areaServed),
    },
    founder: {
      "@type": "Person",
      name: text(business?.founderName, fallback.founderName),
      jobTitle: text(business?.founderJobTitle, fallback.founderJobTitle),
    },
  };
}

// Business and website, rendered on every page.
export function siteJsonLd(doc?: SiteMetadata | null) {
  const siteUrl = resolveSiteUrl(doc?.siteUrl);
  return {
    "@context": "https://schema.org",
    "@graph": [
      localBusinessJsonLd(doc),
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: text(doc?.siteName, "Fit Swim"),
        inLanguage: "de-DE",
        publisher: { "@id": businessId(siteUrl) },
      },
    ],
  };
}

export function breadcrumbJsonLd(siteUrl: string, name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name,
        item: new URL(path, siteUrl).toString(),
      },
    ],
  };
}

function faqPage(url: string, faqs?: { question: string; answer: string }[] | null) {
  const entries = (faqs ?? []).filter(
    (faq) => faq.question?.trim() && faq.answer?.trim()
  );
  if (!entries.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: entries.map((faq) => ({
      "@type": "Question",
      name: faq.question.trim(),
      acceptedAnswer: { "@type": "Answer", text: faq.answer.trim() },
    })),
  };
}

export function topicPageJsonLd(siteUrl: string, page: TopicPage) {
  const url = `${siteUrl}/${page.slug}`;
  const faq = faqPage(url, page.faq?.faqs);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: page.heading,
        serviceType: page.title,
        description: page.shortAnswer,
        url,
        areaServed: { "@type": "City", name: "Berlin" },
        provider: { "@id": businessId(siteUrl) },
      },
      ...(faq ? [faq] : []),
    ],
  };
}

export function businessId(siteUrl: string) {
  return `${siteUrl}/#business`;
}

// Offers and FAQ from the pricing page, linked to the LocalBusiness above.
export function pricingJsonLd(siteUrl: string, pricing?: Pricing | null) {
  if (!pricing) return null;
  const provider = { "@id": businessId(siteUrl) };
  const offers = [
    ...(pricing.trainingPackages?.packages ?? []).map((pack) => ({
      name: pack.name,
      description: pack.description,
      price: pack.price,
    })),
    ...(pricing.additionalServices?.services ?? []).map((service) => ({
      name: service.title,
      description: service.description,
      price: service.price,
    })),
  ].filter((offer) => offer.name && typeof offer.price === "number");
  const faq = faqPage(`${siteUrl}/pricing`, pricing.faqSection?.faqs);

  const graph: Record<string, unknown>[] = [];
  if (offers.length) {
    graph.push({
      "@type": "OfferCatalog",
      "@id": `${siteUrl}/pricing#offers`,
      name: pricing.trainingPackages?.heading || "Preise",
      itemListElement: offers.map((offer) => ({
        "@type": "Offer",
        price: offer.price,
        priceCurrency: "EUR",
        url: `${siteUrl}/pricing`,
        seller: provider,
        itemOffered: {
          "@type": "Service",
          name: offer.name.trim(),
          ...(offer.description ? { description: offer.description } : {}),
          provider,
        },
      })),
    });
  }
  if (faq) graph.push(faq);

  return graph.length
    ? { "@context": "https://schema.org", "@graph": graph }
    : null;
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
