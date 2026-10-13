# SEO output

## Sub-features
`<title>`, meta description, canonical, og/twitter tags, JSON-LD, sitemap, robots, RSS feed, llms.txt.

## How to get to it (user POV)
Crawlers and share previews; view-source.

## Driving it with control-propagatehowto
`node $C compare <preview> <path>` for head tags; `node $C doctor <preview>` for sitemap/robots; `curl -s <preview>/llms.txt`. Proof: compare diff contains only the intended fields.

## Gotchas
Previews serve `noindex, follow` and an empty sitemap on purpose; production must serve `index, follow`. Canonical is built from `siteConfig.url`, so it points to production even on a preview; compare strips the host. Meta descriptions are also checked by meta-lint outside the repo.
