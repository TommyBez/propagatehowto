# Hub

## Sub-features
`/plant-propagation` is the full guide index (GuideRow for every method and species). `/` is a marketing home with a six-row teaser, not the full catalog.

## How to get to it (user POV)
Open `/plant-propagation`, or "Propagation" in the header (footer label is "Plant propagation hub").

## Driving it with control-propagatehowto
`node $C snapshot <preview> /plant-propagation`. Proof: 200, `internalLinks` count equals production's (compare) unless the PR adds a guide. If the diff touches `src/app/(home)/page.tsx`, also `compare` `/`.

## Gotchas
New hubs are on HOLD by Search Counsel; a PR that adds one needs explicit approval. `/guides` and `?cluster=` 308 to `/plant-propagation`. `/about` is a separate feature, not a listing page.

