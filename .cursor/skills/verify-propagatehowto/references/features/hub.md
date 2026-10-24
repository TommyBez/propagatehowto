# Hub

## Sub-features
`/plant-propagation` is the full guide index (a `GuideRow` for every method and species post, plus the avocado seed post under Species). `/` is a marketing home with a six-row teaser, not the full catalog.

## How to get to it (user POV)
Open `/plant-propagation`, or "Propagation" in the header (footer label is "Plant propagation hub").

## Driving it with control-propagatehowto
`node $C snapshot <preview> /plant-propagation`. Proof: 200. `compare` is `"same": true` when the listed rows and the hub copy stay the same, including People also ask answers (snapshot opens closed `<details>` before it hashes `<main>`). A new method, species, or seed post adds one row and two internal links. An edit to a listed post's title, description, date, or reading time also fails `compare`, with no new row. A new `section: "guide"` post does not change this page. Also `compare` `/` if the diff touches `src/app/(home)/page.tsx`. Do the same if a non-guide post enters or leaves the newest six, or if a teaser post's title, description, date, or reading time changes.

## Gotchas
New hubs are on HOLD by Search Counsel; a PR that adds one needs explicit approval. Exact `/guides` and any `?cluster=` query 308 to `/plant-propagation`. Some `/guides/<segment>` rules in next.config go to a method or species URL. `/about` is a separate feature, not a listing page.

