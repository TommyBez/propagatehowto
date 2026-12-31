import type { FaqItem } from "@/lib/faq";
import { plainTextFromMarkdown } from "@/lib/faq";
import type { LeadFigure, Post } from "@/lib/posts";
import { absoluteUrl, siteConfig } from "@/lib/site";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.organization.name,
    url: siteConfig.organization.url,
    email: siteConfig.organization.email,
    description: siteConfig.description,
    logo: {
      "@type": "ImageObject",
      url: siteConfig.organization.logo,
      width: 1200,
      height: 630,
    },
    sameAs: [...siteConfig.organization.sameAs],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: siteConfig.language,
    publisher: {
      "@type": "Organization",
      name: siteConfig.organization.name,
      url: siteConfig.organization.url,
    },
  };
}

export function imageObjectJsonLd(url = absoluteUrl("/og.jpg"), caption?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    url,
    width: 1200,
    height: 630,
    caption: caption ?? siteConfig.name,
  };
}

/** ImageObject for a post's opt-in lead figure (see PostFrontmatter.leadFigure). */
function leadFigureImageObject(figure: LeadFigure) {
  return {
    "@type": "ImageObject",
    url: absoluteUrl(figure.src),
    contentUrl: absoluteUrl(figure.src),
    width: figure.width,
    height: figure.height,
    caption: figure.caption,
    description: figure.alt,
  };
}

export function articleJsonLd(post: Post) {
  const pageUrl = absoluteUrl(`/${post.slug}`);
  const imageUrl = absoluteUrl(post.ogImage || post.image);
  const ogImageObject = {
    "@type": "ImageObject",
    url: imageUrl,
    width: 1200,
    height: 630,
    caption: post.imageAlt,
  };
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: siteConfig.language,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    author: {
      "@type": "Organization",
      name: siteConfig.organization.name,
      url: siteConfig.organization.url,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.organization.name,
      url: siteConfig.organization.url,
      logo: {
        "@type": "ImageObject",
        url: siteConfig.organization.logo,
        width: 1200,
        height: 630,
      },
      sameAs: [...siteConfig.organization.sameAs],
    },
    image: post.leadFigure ? [ogImageObject, leadFigureImageObject(post.leadFigure)] : ogImageObject,
    keywords: post.keywords.join(", "),
    articleSection: post.section,
  };
}

/** A free, browser-only tool page. `date` is both the published and the modified date. */
export function webApplicationJsonLd(tool: {
  name: string;
  description: string;
  path: string;
  date: string;
  image: string;
}) {
  const url = absoluteUrl(tool.path);
  const publisher = {
    "@type": "Organization",
    name: siteConfig.organization.name,
    url: siteConfig.organization.url,
  };
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.description,
    url,
    image: absoluteUrl(tool.image),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    inLanguage: siteConfig.language,
    datePublished: tool.date,
    dateModified: tool.date,
    author: publisher,
    publisher,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** FAQPage from on-page Q&A. Returns null when there are no items (skip empty schema). */
export function faqPageJsonLd(faqs: FaqItem[] | { question: string; answer: string }[]) {
  const mainEntity = faqs
    .map((faq) => {
      const name = plainTextFromMarkdown(faq.question);
      const text = plainTextFromMarkdown(faq.answer);
      if (!name || !text) return null;
      return {
        "@type": "Question",
        name,
        acceptedAnswer: {
          "@type": "Answer",
          text,
        },
      };
    })
    .filter((item): item is NonNullable<typeof item> => item != null);

  if (mainEntity.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity,
  };
}
