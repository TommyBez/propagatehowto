# Guide page

## Sub-features
MDX body, table of contents, People also ask headings (FAQ JSON-LD; the accordion component is hub-only), related guides, source facts, internal links.

## How to get to it (user POV)
Search result or hub link to `/<slug>`, e.g. `/how-to-propagate-pothos`.

## Driving it with control-propagatehowto
`node $C snapshot <preview> /how-to-propagate-pothos` then `node $C compare <preview> /how-to-propagate-pothos`. Proof: status 200, one H1. The pothos `h2` list ends with `People also ask`, then `Keep reading` twice (MDX heading, then `RelatedGuides`). Content is frozen; on an untouched slug `compare` is `"same": true` unless Keep reading lists a related post whose title changed. A screenshot of an edited sentence applies only when a PR edits that slug.

## Gotchas
Slugs are the mdx file names that also pass `isAllowedContentSlug` in `src/lib/site.ts`. Content pages are frozen per FREEZE.md in the Nicchie workspace; a diff on an untouched slug is a no-go. Guide OG bytes are at `/<slug>/opengraph-image/og`, not `/<slug>/opengraph-image`. The HTML `/<slug>` page is this feature; `/<slug>.md` twins (internal rewrite to `/md/<slug>`, which 404s when requested directly; `X-Robots-Tag: noindex`; listed only in `llms.txt`) belong to seo-output.md.
