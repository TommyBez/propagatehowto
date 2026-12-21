# Guide page

## Sub-features
MDX body, hero image, optional captioned lead figure between the H1 and Quick answer (frontmatter `leadFigure`; only `/what-is-a-node-on-a-plant` uses it), table of contents, People also ask headings (FAQ JSON-LD; the accordion component is hub-only), related guides, source facts, internal links.

## How to get to it (user POV)
Search result or hub link to `/<slug>`, e.g. `/how-to-propagate-pothos`.

## Driving it with control-propagatehowto
`node $C snapshot <preview> /how-to-propagate-pothos` then `node $C compare <preview> /how-to-propagate-pothos`. Proof: status 200, one H1. The pothos `h2` list ends with `People also ask`, then `Keep reading` twice (MDX heading, then `RelatedGuides`). Content is frozen; on an untouched slug `compare` is `"same": true` unless Keep reading lists a related post whose title changed. A screenshot of an edited sentence applies only when a PR edits that slug. For a lead figure, also `compare` `/what-is-a-node-on-a-plant`. `compare` prints only fields that differ, so read the image order from `snapshot`, or from `preview/snapshot.json` and `prod/snapshot.json` in the `compare` evidence folder: `images` lists `/images/node-on-pothos-stem.webp` first, then the hero. The page `screenshot` shows the figure and caption above Quick answer.

## Gotchas
A `leadFigure` also turns `image` in the Article JSON-LD from one object into a list of two, with no change to `jsonLdTypes`; `jsonLdSha256` is the field that moves. Slugs are the mdx file names that also pass `isAllowedContentSlug` in `src/lib/site.ts`. Content pages are frozen per FREEZE.md in the Nicchie workspace; a diff on an untouched slug is a no-go. Guide OG bytes are at `/<slug>/opengraph-image/og`, not `/<slug>/opengraph-image`. The HTML `/<slug>` page is this feature; `/<slug>.md` twins (internal rewrite to `/md/<slug>`, which 404s when requested directly; `X-Robots-Tag: noindex`; listed only in `llms.txt`) belong to seo-output.md.
