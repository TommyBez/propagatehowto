# Water-change calculator

## Sub-features
Days since change, water look radios, leaves-in-water and mushy-stem checkboxes, result advice (`src/lib/water-change.ts`).

## How to get to it (user POV)
`/tools/propagation-water`, fill the form.

## Driving it with control-propagatehowto
`node $C type <preview> /tools/propagation-water "input[name=days]=5" "input[name=water-look] >> nth=0=!click"`. Proof: aria-live result text is non-empty advice and matches production for the same input.

## Gotchas
Checkboxes: add `<selector>=!click` for `input[name=leaves-in-water]`, `input[name=mushy-stem]` if the diff touches them.
