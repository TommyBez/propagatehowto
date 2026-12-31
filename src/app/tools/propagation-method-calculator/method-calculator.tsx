"use client";

import { useState } from "react";
import Link from "next/link";
import {
  METHODS,
  METHOD_LINK_LABELS,
  PLANTS,
  PLANT_CONDITION_OPTIONS,
  PREFERRED_METHOD_OPTIONS,
  ROOTING_MEDIUM_OPTIONS,
  SOURCES,
  alternativeStatements,
  choosePropagationMethod,
  noticeStatement,
  resultNotes,
  resultSources,
  selectedStatements,
  type MethodDecision,
  type Plant,
  type PlantMethod,
} from "@/lib/propagation-method";

const defaults = { plant: "", preferred: "any", medium: "any", condition: "none" };

type Field = keyof typeof defaults;

function LinkList({ hrefs }: { hrefs: readonly string[] }) {
  return hrefs.map((href, index) => (
    <span key={href}>
      {index > 0 ? " · " : null}
      <Link href={href}>{METHOD_LINK_LABELS[href]}</Link>
    </span>
  ));
}

function SelectField({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: Field;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (name: Field, value: string) => void;
}) {
  return (
    <label className="calc-field calc-field--span">
      <span className="calc-field__label">{label}</span>
      <select name={name} value={value} onChange={(event) => onChange(name, event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function OtherMethod({ method, plant }: { method: PlantMethod; plant: Plant }) {
  const { label, cutting, links } = METHODS[method.kind];
  const medium = !cutting
    ? ""
    : method.waterLine
      ? " in soil or rooting mix, or in water"
      : " in soil or rooting mix";
  return (
    <li>
      <p className="calc-result__method">
        {label}
        {medium}
      </p>
      {alternativeStatements(method).map((statement) => (
        <p key={statement.text}>{statement.text}</p>
      ))}
      {links.length > 0 ? (
        <p>
          <LinkList hrefs={links} />
        </p>
      ) : (
        <p>
          <Link href={plant.guide}>How to propagate {plant.inlineName}</Link>
        </p>
      )}
    </li>
  );
}

function ResultDetails({ decision }: { decision: MethodDecision }) {
  const { plant, alternatives, links } = decision;
  const [guide, ...methodLinks] = links;
  return (
    <div className="calc-result__details">
      {[...selectedStatements(decision), ...resultNotes(decision)].map((statement) => (
        <p key={statement.text}>{statement.text}</p>
      ))}
      <p>
        <Link href={guide} className="btn btn--primary">
          How to propagate {plant.inlineName}
        </Link>
      </p>
      {methodLinks.length > 0 ? (
        <p>
          <LinkList hrefs={methodLinks} />
        </p>
      ) : null}
      {alternatives.length > 0 ? (
        <>
          <h3>Other methods</h3>
          <ul className="calc-result__methods">
            {alternatives.map((method) => (
              <OtherMethod key={method.kind} method={method} plant={plant} />
            ))}
          </ul>
        </>
      ) : null}
      <h3>Sources for this result</h3>
      <ul>
        {resultSources(decision).map((id) => (
          <li key={id}>
            <a href={SOURCES[id].url} rel="noopener noreferrer">
              {SOURCES[id].title}
            </a>
            , {SOURCES[id].publisher}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MethodCalculator() {
  const [values, setValues] = useState(defaults);
  const setField = (name: Field, value: string) =>
    setValues((current) => ({ ...current, [name]: value }));
  const outcome = choosePropagationMethod(values);

  return (
    <section className="calc" aria-label="Propagation Method Calculator">
      <div className="calc-fields">
        <div className="calc-field calc-field--span">
          <label className="calc-field__label" htmlFor="method-plant">
            Plant
          </label>
          <select
            id="method-plant"
            name="plant"
            required
            value={values.plant}
            onChange={(event) => setField("plant", event.target.value)}
            aria-describedby="method-plant-hint"
          >
            <option value="">Choose a plant</option>
            {PLANTS.map((plant) => (
              <option key={plant.id} value={plant.id}>
                {plant.name} ({plant.scientific})
              </option>
            ))}
          </select>
          <span id="method-plant-hint" className="calc-field__hint">
            Pick one of the 16 houseplants. Each one has its own guide.
          </span>
        </div>
        <details className="calc-more calc-field--span">
          <summary>More options</summary>
          <div className="calc-fields">
            <SelectField
              label="Preferred method"
              name="preferred"
              value={values.preferred}
              options={PREFERRED_METHOD_OPTIONS}
              onChange={setField}
            />
            <SelectField
              label="Where to root cuttings"
              name="medium"
              value={values.medium}
              options={ROOTING_MEDIUM_OPTIONS}
              onChange={setField}
            />
            <SelectField
              label="Anything else about your plant?"
              name="condition"
              value={values.condition}
              options={PLANT_CONDITION_OPTIONS}
              onChange={setField}
            />
          </div>
        </details>
      </div>
      <button type="button" className="btn btn--ghost calc-reset" onClick={() => setValues(defaults)}>
        Reset
      </button>

      <div className="calc-result">
        {/* Only the headline is announced; the longer details below are read on demand. */}
        <div aria-live="polite" aria-atomic="true">
          {outcome.status === "ok" ? (
            <>
              <h2 className="calc-result__plant">
                {outcome.plant.name} ({outcome.plant.scientific})
              </h2>
              {outcome.notices.map((key) => (
                <p key={key} className="calc-result__notice">
                  {noticeStatement(key, outcome).text}
                </p>
              ))}
              <p className="calc-result__label">Start with</p>
              <p className="calc-result__value">
                {METHODS[outcome.selected.kind].label}
                {outcome.rooting === "water" ? " in water" : null}
                {outcome.rooting === "solid" ? " in soil or rooting mix" : null}
              </p>
            </>
          ) : (
            <p>{outcome.message}</p>
          )}
        </div>
        {outcome.status === "ok" ? <ResultDetails decision={outcome} /> : null}
      </div>
    </section>
  );
}
