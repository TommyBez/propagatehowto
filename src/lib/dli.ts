/** Iowa State / Virginia Tech: DLI = PPFD × hours × 0.0036 (PPFD in µmol·m⁻²·s⁻¹). */
export const DLI_FACTOR = 0.0036;

export function dailyLightIntegral(ppfd: number, hours: number): number {
  return ppfd * hours * DLI_FACTOR;
}

/** One decimal is enough; drop a trailing .0 so the page does not look more precise than the inputs. */
export function formatDli(dli: number): string {
  const rounded = Math.round(dli * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function dliBandNote(dli: number): string {
  const inVirginiaTechCuttings = dli >= 5 && dli <= 10;
  const inIowaMediumCuttings = dli >= 6 && dli <= 10;
  const inIowaHighSeedlingLow = dli >= 12 && dli <= 16;

  if (inVirginiaTechCuttings && inIowaMediumCuttings) {
    return "In range for Virginia Tech’s cuttings and seedlings (about 5 to 10) and for Iowa State’s medium band for vegetative cuttings (6 to 10).";
  }
  if (inVirginiaTechCuttings) {
    return "In range for Virginia Tech’s cuttings and seedlings (about 5 to 10). Iowa State’s medium band for vegetative cuttings starts at 6.";
  }
  if (inIowaHighSeedlingLow) {
    return "Above Virginia Tech’s cuttings and seedling examples (about 5 to 10). Iowa State’s high band (12 to 16) includes some seedling starts on the low side of that range.";
  }
  if (dli < 5) {
    return "Below Virginia Tech’s cuttings and seedling examples (about 5 to 10) and below Iowa State’s medium band for vegetative cuttings (6 to 10). Raise PPFD or add lamp hours, then check again.";
  }
  return "Above Virginia Tech’s cuttings and seedling examples (about 5 to 10). Iowa State’s medium band for vegetative cuttings is 6 to 10; its high band for some seedling starts is 12 to 16.";
}
