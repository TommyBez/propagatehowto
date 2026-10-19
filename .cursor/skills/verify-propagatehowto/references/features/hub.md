# Hub

## Sub-features
`/plant-propagation` is the full guide index (a `GuideRow` for every method and species post, plus the avocado seed post under Species). `/` is a marketing home with a six-row teaser, not the full catalog.

## How to get to it (user POV)
Open `/plant-propagation`, or "Propagation" in the header (footer label is "Plant propagation hub").

## Driving it with control-propagatehowto
`node $C snapshot <preview> /plant-propagation`. Proof: 200. `compare` matches production unless the PR adds a method, species, or seed post (each new row adds two internal links). A new `section: "guide"` post does not change this page. If the diff touches `src/app/(home)/page.tsx`, or adds a non-guide post new enough to enter the newest six, also `compare` `/`.

## Gotchas
New hubs are on HOLD by Search Counsel; a PR that adds one needs explicit approval. Exact `/guides` and any `?cluster=` query 308 to `/plant-propagation`. Some `/guides/<segment>` rules in next.config go to a method or species URL. `/about` is a separate feature, not a listing page.

