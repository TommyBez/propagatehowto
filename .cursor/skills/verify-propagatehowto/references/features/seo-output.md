# SEO output

## Sub-features
`<title>`, meta description, canonical, og/twitter tags, JSON-LD, sitemap, robots, RSS feed, llms.txt, OG/twitter image routes.

## How to get to it (user POV)
Crawlers and share previews; view-source.

## Driving it with control-propagatehowto
`node $C compare <preview> <path>` for head tags; `node $C doctor <preview>` for sitemap/robots; `curl -s <preview>/llms.txt` and `curl -sI <preview>/feed.xml`. For OG: GET `/opengraph-image` on `/`, `/about`, `/plant-propagation`, and the two `/tools/*` pages; GET `/<slug>/opengraph-image/og` on a guide. Proof: compare diff contains only the intended fields; OG responses are `image/jpeg` (photos) or `image/png` (Satori cards on About and both tools).

## Gotchas
Previews serve `noindex, follow` and an empty sitemap on purpose; production must serve `index, follow`. Canonical is built from `siteConfig.url`, so it points to production even on a preview; compare strips the host. Meta descriptions are also checked by meta-lint outside the repo. `doctor` does not hit feed, llms, or OG. Sitemap static extras: `/about`, `/privacy`, `/affiliate`. Guide file-based OG uses `generateImageMetadata` id `og`, so `/how-to-propagate-pothos/opengraph-image` 404s and `/how-to-propagate-pothos/opengraph-image/og` 200s. About/privacy/affiliate inherit the site `ogTitle` unless a PR sets page-level openGraph.
