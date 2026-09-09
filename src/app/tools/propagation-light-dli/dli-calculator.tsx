"use client";

import { useMemo, useState } from "react";
import { dailyLightIntegral, dliBandNote, formatDli } from "@/lib/dli";

function parseInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return null;
  return value;
}

export function DliCalculator() {
  const [ppfdRaw, setPpfdRaw] = useState("");
  const [hoursRaw, setHoursRaw] = useState("");

  const result = useMemo(() => {
    const ppfd = parseInput(ppfdRaw);
    const hours = parseInput(hoursRaw);
    if (ppfd == null || hours == null) return { kind: "empty" as const };
    if (ppfd < 0) return { kind: "invalid" as const, message: "PPFD cannot be negative." };
    if (hours < 0 || hours > 24) {
      return { kind: "invalid" as const, message: "Hours per day need to be between 0 and 24." };
    }
    const dli = dailyLightIntegral(ppfd, hours);
    return {
      kind: "ok" as const,
      dli,
      hours,
    };
  }, [ppfdRaw, hoursRaw]);

  return (
    <div className="calc">
      <div className="calc-fields">
        <label className="calc-field">
          <span className="calc-field__label">PPFD</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            name="ppfd"
            value={ppfdRaw}
            onChange={(event) => setPpfdRaw(event.target.value)}
            placeholder="e.g. 100"
            aria-describedby="ppfd-hint"
          />
          <span id="ppfd-hint" className="calc-field__hint">
            µmol·m⁻²·s⁻¹ at the cutting or seedling
          </span>
        </label>
        <label className="calc-field">
          <span className="calc-field__label">Hours per day</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            max={24}
            step="any"
            name="hours"
            value={hoursRaw}
            onChange={(event) => setHoursRaw(event.target.value)}
            placeholder="e.g. 14"
            aria-describedby="hours-hint"
          />
          <span id="hours-hint" className="calc-field__hint">
            Lamp-on hours, not a 24-hour schedule
          </span>
        </label>
      </div>

      <div className="calc-result" aria-live="polite">
        {result.kind === "ok" ? (
          <>
            <p className="calc-result__value">
              {formatDli(result.dli)}{" "}
              <span className="calc-result__unit">mol·m⁻²·d⁻¹</span>
            </p>
            <p className="calc-result__formula">
              DLI = {ppfdRaw.trim()} × {hoursRaw.trim()} × 0.0036
            </p>
            <p>{dliBandNote(result.dli)}</p>
            {result.hours >= 24 ? (
              <p>
                University of Minnesota, cited on the grow-lights page, says many plants need a dark
                period. Do not leave lights on continuously.
              </p>
            ) : null}
          </>
        ) : result.kind === "invalid" ? (
          <p>{result.message}</p>
        ) : (
          <p>Enter PPFD and hours to see DLI. The page does not invent a PPFD from fixture type.</p>
        )}
      </div>
    </div>
  );
}
