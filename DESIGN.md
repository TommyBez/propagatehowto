# Design system — Propagate How-To

## World
Chlorophyll ledger: cool sage canvas, ink charcoal, one leaf-green accent. Field-guide editorial, not SaaS marketing.

## Type
- Display: Literata
- UI/body: IBM Plex Sans
- Measure: ~62ch
- Tabular nums on DIY measurements

## Color
- Canvas `#E7EFE6`, paper `#F4F8F3`, ink `#1A211C`, leaf `#2F6B4F`
- Hierarchy via opacity on ink, not extra hues

## Layout
- Sticky brand header; primary nav marks the current page; on narrow screens the nav is one scrollable row
- Hero: brand-first, one headline, one sentence, CTA, full-bleed propagation photo under a canvas shade
- Guide rows with meta rail + title (no hover zoom on thumbnails)
- Article: short measure + sticky TOC margin; on narrow screens the TOC collapses above the article
- Lists in prose keep their markers (Tailwind preflight strips them; `.article-body` / `.prose-page .measure` restore)
- Skip link to `#main`; fixed z-index scale (`--z-header`, `--z-skip`)

## Motion
- Button active scale only
- Respect `prefers-reduced-motion`

## Anti-patterns refused
- Inter as identity, purple gradients, three equal icon cards, fade-up-everything
- Cream + terracotta plant-blog default, FAQPage/HowTo rich-result schema
