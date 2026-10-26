# SEO output

## Sub-features
`<title>`, meta description, canonical, og/twitter tags, JSON-LD, sitemap, robots, RSS feed, llms.txt, OG/twitter image routes.

## How to get to it (user POV)
Crawlers and share previews; view-source.

## Driving it with control-propagatehowto
`node $C compare <preview> <path>` for head tags (`ogImage` and `twitterImage` included, host stripped). `node $C doctor <preview>` for sitemap and robots. `curl -s <preview>/llms.txt` and `curl -sI <preview>/feed.xml`. For OG bytes, GET the snapshot `ogImage` URL. Home uses `src/app/(home)/opengraph-image.ts` and the matching twitter file. Next serves them as `/opengraph-image-<hash>` and `/twitter-image-<hash>` because the files sit in a route group. `/opengraph-image` and `/twitter-image` are the layout default JPEGs from `src/app/opengraph-image.ts`, not the home card. Hub, About, and both `/tools/*` pages use `/<path>/opengraph-image`. Guides use `/<slug>/opengraph-image/og`. Proof: compare diff contains only the intended fields. OG responses are `image/jpeg` (photos) or `image/png` (Satori cards on About and both tools).

## Gotchas
Previews serve `noindex, follow` and an empty sitemap on purpose; production must serve `index, follow`. Canonical is built from `siteConfig.url`, so it points to production even on a preview; compare strips the host. Meta descriptions are also checked by `scripts/meta-lint.py` in this repo. This skill does not run it. `doctor` does not hit feed, llms, or OG. Sitemap static extras: `/about`, `/privacy`, `/affiliate`. Guide file-based OG and twitter images use `generateImageMetadata` id `og`, so `/how-to-propagate-pothos/opengraph-image` and `/how-to-propagate-pothos/twitter-image` 404, and the `/og` suffixes 200. About/privacy/affiliate inherit the site `ogTitle` unless a PR sets page-level openGraph. Home `og:image` and `twitter:image` are not `/opengraph-image` or `/twitter-image`. A 200 JPEG there is the layout default. Read the snapshot `ogImage` and `twitterImage` fields.
