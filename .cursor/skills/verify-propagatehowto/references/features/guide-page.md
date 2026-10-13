# Guide page

## Sub-features
MDX body, table of contents, People Also Ask block, related guides, source facts, internal links.

## How to get to it (user POV)
Search result or hub link to `/<slug>`, e.g. `/how-to-propagate-pothos`.

## Driving it with control-propagatehowto
`node $C snapshot <preview> /how-to-propagate-pothos` then `node $C compare <preview> /how-to-propagate-pothos`. Proof: status 200, one H1, expected H2 list, screenshot shows the edited sentence, compare diff shows only the intended change.

## Gotchas
Slugs are the mdx file names. Content pages are frozen per FREEZE.md in the Nicchie workspace; a diff on an untouched slug is a no-go.
