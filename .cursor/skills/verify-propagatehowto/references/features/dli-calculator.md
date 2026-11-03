# DLI calculator

## Sub-features
PPFD and hours inputs and the live result in `src/app/tools/propagation-light-dli/dli-calculator.tsx`. Math in `src/lib/dli.ts`.

## How to get to it (user POV)
`/tools/propagation-light-dli`, type values.

## Driving it with control-propagatehowto
`node $C type <preview> /tools/propagation-light-dli "input[name=ppfd]=200" "input[name=hours]=16"`. Proof: the result starts with 11.5 mol·m⁻²·d⁻¹ (200 x 16 x 0.0036) and the screenshot shows it.

## Gotchas
Result updates on input change; the CLI waits for network idle plus 300 ms.
