"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LIGHT_ADDON,
  WATER_LOOK_OPTIONS,
  evaluateWaterChange,
  isWaterLook,
  parseWholeDays,
  waterChangeResult,
  type WaterLook,
} from "@/lib/water-change";

export function WaterChangeCalculator() {
  const [daysRaw, setDaysRaw] = useState("");
  const [lookRaw, setLookRaw] = useState("");
  const [leavesInWater, setLeavesInWater] = useState(false);
  const [mushyStem, setMushyStem] = useState(false);

  const result = useMemo(() => {
    const days = parseWholeDays(daysRaw);
    const lookPicked = isWaterLook(lookRaw);
    if (days === null && !lookPicked) return { kind: "empty" as const };
    if (days === "invalid") {
      return { kind: "invalid" as const, message: "Days must be between 0 and 30." };
    }
    if (days === null) return { kind: "empty" as const };
    if (!lookPicked) {
      return { kind: "invalid" as const, message: "Pick how the water looks." };
    }
    const look = lookRaw as WaterLook;
    const key = evaluateWaterChange({
      days,
      look,
      leavesInWater,
      mushyStem,
    });
    return { kind: "ok" as const, result: waterChangeResult(key, days) };
  }, [daysRaw, lookRaw, leavesInWater, mushyStem]);

  return (
    <div className="calc">
      <div className="calc-fields">
        <label className="calc-field">
          <span className="calc-field__label">Days since last full water change</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={30}
            step={1}
            name="days"
            value={daysRaw}
            onChange={(event) => setDaysRaw(event.target.value)}
            placeholder="e.g. 3"
            aria-describedby="days-hint"
          />
          <span id="days-hint" className="calc-field__hint">
            Whole days since you emptied and refilled (0–30)
          </span>
        </label>
        <label className="calc-field">
          <span className="calc-field__label">Water look</span>
          <select
            name="water-look"
            value={lookRaw}
            onChange={(event) => setLookRaw(event.target.value)}
            aria-describedby="look-hint"
          >
            <option value=""></option>
            {WATER_LOOK_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span id="look-hint" className="calc-field__hint">
            Match what you see through the glass
          </span>
        </label>
        <label className="calc-field calc-field--span calc-check">
          <input
            type="checkbox"
            name="leaves-in-water"
            checked={leavesInWater}
            onChange={(event) => setLeavesInWater(event.target.checked)}
            aria-describedby="leaves-hint"
          />
          <span className="calc-check__text">
            <span className="calc-field__label">Leaves are sitting in the water</span>
            <span id="leaves-hint" className="calc-field__hint">
              UMD, Mobot, and Montana State: keep foliage above the waterline
            </span>
          </span>
        </label>
        <label className="calc-field calc-field--span calc-check">
          <input
            type="checkbox"
            name="mushy-stem"
            checked={mushyStem}
            onChange={(event) => setMushyStem(event.target.checked)}
            aria-describedby="mushy-hint"
          />
          <span className="calc-check__text">
            <span className="calc-field__label">Stem feels soft, mushy, or collapsing</span>
            <span id="mushy-hint" className="calc-field__hint">
              Failed cuttings should come out of the jar (Illinois / UMN). Do not invent a scrub or
              recut checklist.
            </span>
          </span>
        </label>
      </div>

      <div className="calc-result" aria-live="polite">
        {result.kind === "ok" ? (
          <>
            <p className="calc-result__value">{result.result.title}</p>
            <p>{result.result.body}</p>
            {result.result.links.length > 0 ? (
              <p className="calc-result__links">
                {result.result.links.map((link, index) => (
                  <span key={link.href}>
                    {index > 0 ? " · " : null}
                    <Link href={link.href}>{link.label}</Link>
                  </span>
                ))}
              </p>
            ) : null}
            {result.result.showLightAddon ? (
              <p className="calc-result__addon">
                {LIGHT_ADDON.body}{" "}
                <Link href={LIGHT_ADDON.links[0].href}>{LIGHT_ADDON.links[0].label}</Link>
                {" · "}
                <Link href={LIGHT_ADDON.links[1].href}>{LIGHT_ADDON.links[1].label}</Link>
              </p>
            ) : null}
          </>
        ) : result.kind === "invalid" ? (
          <p>{result.message}</p>
        ) : (
          <p>Enter days and how the water looks to see whether to change the jar.</p>
        )}
      </div>
    </div>
  );
}
