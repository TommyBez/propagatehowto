# Water-change calculator

## Sub-features
Days since change, water look radios, leaves-in-water and mushy-stem checkboxes, result advice (`src/lib/water-change.ts`).

## How to get to it (user POV)
`/tools/propagation-water`, fill the form.

## Driving it with control-propagatehowto
`node $C type <preview> /tools/propagation-water "input[name=days]=5" "input[name=water-look] >> nth=0=!click"`. Proof: `result` contains `Change today` then `It has been 5 days since a full change.` Run the same `type` on production and require the same `result`. `compare` does not fill the form. Idle and error copy in `[aria-live]` is also non-empty, so do not treat any text as a pass.

## Gotchas
Checkboxes: add `<selector>=!click` for `input[name=leaves-in-water]`, `input[name=mushy-stem]` if the diff touches them.
