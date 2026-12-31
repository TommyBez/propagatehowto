"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PLANTS, SOURCES, plantAnswer, type Plant } from "@/lib/propagation-method";

/** `spacer` swaps the heading and link for plain elements of the same size. */
type CardPartProps = { plant: Plant; spacer?: boolean };

function PlantDetails({ plant, spacer }: CardPartProps) {
  const { startWith, alsoWorks, waterRooting } = plantAnswer(plant);
  const Heading = spacer ? "div" : "h3";
  const guideClass = "btn btn--primary finder-card__guide";
  const guideLabel = `How to propagate ${plant.inlineName}`;
  return (
    <>
      <Heading className="finder-card__plant">
        {plant.name} <span>({plant.scientific})</span>
      </Heading>
      <dl className="finder-card__facts">
        <div className="finder-card__start">
          <dt>Start with</dt>
          <dd>{startWith}</dd>
        </div>
        <div>
          <dt>Also works</dt>
          <dd>{alsoWorks ?? "None listed"}</dd>
        </div>
        <div>
          <dt>Water rooting listed</dt>
          <dd>{waterRooting}</dd>
        </div>
      </dl>
      {plant.notes?.map(({ label, text }) => (
        <p key={text} className="finder-card__note">
          {label ? <strong>{label}: </strong> : null}
          {text}
        </p>
      ))}
      {spacer ? (
        <span className={guideClass}>{guideLabel}</span>
      ) : (
        <Link href={plant.guide} className={guideClass}>
          {guideLabel}
        </Link>
      )}
    </>
  );
}

function CardSources({ plant, spacer }: CardPartProps) {
  const publishers = new Set(plantAnswer(plant).sources.map((id) => SOURCES[id].publisher));
  return (
    <p className="finder-card__sources">
      {spacer ? "Sources" : <a href="#sources">Sources</a>}: {[...publishers].join(", ")}
    </p>
  );
}

/** Invisible copies of every answer, so the card always fits the longest one at any width or text size. */
const cardSpacers = PLANTS.map((plant) => (
  <div key={plant.id} className="finder-card__layer finder-card__layer--spacer" aria-hidden="true">
    <div>
      <PlantDetails plant={plant} spacer />
    </div>
    <CardSources plant={plant} spacer />
  </div>
));

export function MethodFinder() {
  const [picked, setPicked] = useState<{ plant: Plant; byPointer: boolean } | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const plant = picked?.plant;

  // On a phone the answer can start below the screen, so bring it into view after a tap.
  // Keyboard users stay where they are: scrolling could push the focused button off the screen.
  useEffect(() => {
    if (picked?.byPointer) answerRef.current?.scrollIntoView({ block: "nearest" });
  }, [picked]);

  return (
    <section className="finder" aria-labelledby="finder-heading">
      <h2 id="finder-heading">Pick your plant</h2>
      <div className="finder-grid" role="group" aria-labelledby="finder-heading">
        {PLANTS.map((option) => (
          <button
            key={option.id}
            type="button"
            className="finder-tile"
            aria-pressed={option === plant}
            // A click from the keyboard has a detail of 0.
            onClick={(event) => setPicked({ plant: option, byPointer: event.detail > 0 })}
          >
            {option.name} <span className="finder-tile__scientific">{option.scientific}</span>
          </button>
        ))}
      </div>
      <div className="finder-card">
        {cardSpacers}
        <div className="finder-card__layer">
          <div ref={answerRef} className="finder-card__answer" aria-live="polite" aria-atomic="true">
            {plant ? <PlantDetails plant={plant} /> : <p>Your plant&apos;s answer shows here.</p>}
          </div>
          {plant ? <CardSources plant={plant} /> : null}
        </div>
      </div>
    </section>
  );
}
