const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://photoreadyindia.com";

export function buildWebAppSchema({ name, description, path = "/" }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: `${BASE_URL}${path}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
  };
}

export function buildFaqSchema(faqs) {
  if (!Array.isArray(faqs) || !faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };
}

export function buildBreadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${BASE_URL}${item.path}`,
    })),
  };
}

export function buildHowToSchema({ name, description, steps }) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    step: steps.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "PhotoReady India",
    url: BASE_URL,
    email: "hello@photoreadyindia.com",
    logo: `${BASE_URL}/opengraph-image`,
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "PhotoReady India",
    url: BASE_URL,
    inLanguage: ["en-IN", "hi-IN", "mr-IN"],
  };
}

export function buildArticleSchema({ title, description, path, datePublished, image }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: image || `${BASE_URL}/opengraph-image`,
    datePublished,
    dateModified: datePublished,
    mainEntityOfPage: `${BASE_URL}${path}`,
    author: {
      "@type": "Organization",
      name: "PhotoReady India",
    },
    publisher: {
      "@type": "Organization",
      name: "PhotoReady India",
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/opengraph-image`,
      },
    },
  };
}

export function serializeJsonLd(data) {
  const clean = Array.isArray(data) ? data.filter(Boolean) : data;
  return JSON.stringify(clean).replace(/</g, "\\u003c");
}
