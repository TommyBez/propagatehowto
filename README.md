# Propagate How-To

Indoor houseplant propagation field guides for [www.propagatehowto.com](https://www.propagatehowto.com).

## Stack

- Next.js App Router
- MDX posts in `content/posts/`
- Tailwind CSS v4

## Develop

```bash
npm install
npm run dev
```

## Add a guide

Drop an `.mdx` file in `content/posts/` with frontmatter:

```yaml
title: "..."
description: "..."
slug: my-guide-slug
date: 2026-08-26
cluster: water # water | soil | leaves | division | air-layering | species
keywords: ["..."]
related: ["other-slug"]
plant: pothos # optional
```

## Build

```bash
npm run build
npm start
```

Canonical URLs, sitemap, robots.txt, and `/feed.xml` assume `https://www.propagatehowto.com`.
