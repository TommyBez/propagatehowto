"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PLANTS, SOURCES, plantAnswer, type Plant } from "@/lib/propagation-method";

function PlantDetails({ plant }: { plant: Plant }) {
  const { startWith, alsoWorks, waterRooting } = plantAnswer(plant);
  return (
    <>
      <h3 className="finder-card__plant">
        {plant.name} <span>({plant.scientific})</span>
      </h3>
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
      <Link href={plant.guide} className="btn btn--primary finder-card__guide">
        How to propagate {plant.inlineName}
      </Link>
    </>
  );
}

function CardSources({ plant }: { plant: Plant }) {
  const publishers = new Set(plantAnswer(plant).sources.map((id) => SOURCES[id].publisher));
  return (
    <p className="finder-card__sources">
      <a href="#sources">Sources</a>: {[...publishers].join(", ")}
    </p>
  );
}

export function MethodFinder() {
  const [plant, setPlant] = useState<Plant | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  // On a phone the answer can start below the screen, so bring it into view after a tap.
  useEffect(() => {
    if (plant) answerRef.current?.scrollIntoView({ block: "nearest" });
  }, [plant]);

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
            onClick={() => setPlant(option)}
          >
            {option.name} <span className="finder-tile__scientific">{option.scientific}</span>
          </button>
        ))}
      </div>
      <div className="finder-card">
        <div ref={answerRef} className="finder-card__answer" aria-live="polite" aria-atomic="true">
          {plant ? <PlantDetails plant={plant} /> : <p>Your plant&apos;s answer shows here.</p>}
        </div>
        {plant ? <CardSources plant={plant} /> : null}
      </div>
    </section>
  );
}
