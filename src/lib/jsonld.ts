import type { FaqItem } from "@/lib/faq";
import { plainTextFromMarkdown } from "@/lib/faq";
import type { Post } from "@/lib/posts";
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

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.author.name,
    url: siteConfig.author.url,
    worksFor: {
      "@type": "Organization",
      name: siteConfig.organization.name,
      url: siteConfig.organization.url,
    },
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

export function articleJsonLd(post: Post) {
  const pageUrl = absoluteUrl(`/${post.slug}`);
  const imageUrl = absoluteUrl(post.ogImage || post.image);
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
      "@type": "Person",
      name: siteConfig.author.name,
      url: siteConfig.author.url,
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
    image: {
      "@type": "ImageObject",
      url: imageUrl,
      width: 1200,
      height: 630,
      caption: post.imageAlt,
    },
    keywords: post.keywords.join(", "),
    articleSection: post.section,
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
