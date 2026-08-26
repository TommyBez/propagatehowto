import { absoluteUrl, siteConfig } from "@/lib/site";
import type { Post } from "@/lib/posts";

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
  // No SearchAction — Search Counsel 2026: do not invent site search schema.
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

export function imageObjectJsonLd(url = absoluteUrl("/og.png"), caption?: string) {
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
  const imageUrl = absoluteUrl("/og.png");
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
      "@id": absoluteUrl(`/guides/${post.slug}`),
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
    },
    keywords: post.keywords.join(", "),
    articleSection: post.cluster,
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
