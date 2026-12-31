// Run with `npm run test:method` (Node 22.18+ strips the TypeScript types).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { PLANTS, SOURCES, plantAnswer } from "../src/lib/propagation-method.ts";
import { isAllowedContentSlug, toolRegistry, urlMap } from "../src/lib/site.ts";

/** Per plant: start with, also works, water rooting listed, guide, and what its notes must cover. */
const EXPECTED = {
  "african-violet": ["Leaf petiole cutting", "Division", "No", "/how-to-propagate-african-violet", []],
  aloe: ["Division or offsets", null, "No", "/how-to-propagate-aloe", []],
  peperomia: ["Leaf petiole cutting", "Stem cutting, division", "No", "/how-to-propagate-peperomia", [/^Iowa State and Nebraska Extension describe peperomia in general/]],
  "boston-fern": ["Division", "Runners", "No", "/how-to-propagate-boston-fern", []],
  "christmas-cactus": ["Stem cutting", null, "No", "/how-to-propagate-christmas-cactus", [/May or June/, /glass of water/]],
  coleus: ["Stem cutting", null, "Yes, stem cutting", "/how-to-propagate-coleus", []],
  philodendron: ["Stem cutting", "Air layering", "Yes, stem cutting", "/how-to-propagate-philodendron", [/heartleaf philodendron/]],
  "jade-plant": ["Stem cutting", "Whole leaf cutting", "No", "/how-to-propagate-jade-plant", [/dry for a few days/, /^Variegated jade: .*use a stem cutting/, /glass of water/]],
  monstera: ["Stem cutting", "Air layering, division", "Yes, stem cutting", "/how-to-propagate-monstera", [/division, as long as each division includes a node/, /lack a node/]],
  "peace-lily": ["Division", null, "No", "/how-to-propagate-peace-lily", []],
  pothos: ["Stem cutting", null, "Yes, stem cutting", "/how-to-propagate-pothos", [/at least one node/]],
  "rubber-plant": ["Stem cutting", "Air layering", "No", "/how-to-propagate-rubber-plant", [/^Large or leggy plant: Start with air layering/]],
  "snake-plant": ["Division", "Leaf section cutting", "No", "/how-to-propagate-snake-plant", [/^Variegated leaves: Use division only/]],
  "spider-plant": ["Plantlets", "Division", "No", "/how-to-propagate-spider-plant", [/^No plantlets: Start with division/]],
  hoya: ["Stem cutting", null, "Yes, stem cutting", "/how-to-propagate-hoya", [/^Leaf cuttings: .*will not form a vine/]],
  "zz-plant": ["Division", "Leaf petiole cutting", "No", "/how-to-propagate-zz-plant", []],
};

test("the picker lists the 16 expected plants alphabetically", () => {
  assert.equal(PLANTS.length, 16);
  assert.deepEqual(PLANTS.map(({ id }) => id), Object.keys(EXPECTED));
  const names = PLANTS.map(({ name }) => name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, "en")));
});

for (const plant of PLANTS) {
  test(`${plant.name}: card and guide link`, () => {
    const [startWith, alsoWorks, waterRooting, guide, notePatterns] = EXPECTED[plant.id];
    const answer = plantAnswer(plant);
    assert.equal(answer.startWith, startWith);
    assert.equal(answer.alsoWorks, alsoWorks);
    assert.equal(answer.waterRooting, waterRooting);

    assert.equal(plant.guide, guide);
    assert.ok(isAllowedContentSlug(guide.slice(1)), guide);
    assert.ok(existsSync(new URL(`../content/posts${guide}.mdx`, import.meta.url)), guide);

    const notes = (plant.notes ?? []).map(({ label, text }) => (label ? `${label}: ${text}` : text));
    assert.equal(notes.length, notePatterns.length);
    notes.forEach((note, index) => assert.match(note, notePatterns[index]));
  });
}

test("every method has a source, and notes name exactly the sources they list", () => {
  const publishers = [
    "Clemson",
    "Illinois",
    "Iowa State",
    "Maryland",
    "Minnesota",
    "NC State",
    "Nebraska",
    "Wisconsin",
  ];
  for (const plant of PLANTS) {
    for (const { kind, sources } of plant.methods) assert.ok(sources.length > 0, `${plant.id} ${kind}`);
    assert.ok(plantAnswer(plant).sources.every((id) => SOURCES[id]));
    for (const { text, sources } of plant.notes ?? []) {
      const cited = sources.map((id) => SOURCES[id].publisher);
      for (const name of publishers) {
        assert.equal(text.includes(name), cited.some((entry) => entry.includes(name)), `${name}: ${text}`);
      }
    }
  }
});

test("the tool lives at the new URL under its new name", () => {
  assert.equal(urlMap.tools.method, "/tools/propagation-method-finder");
  assert.equal(toolRegistry.method.label, "Propagation Method Finder");
  const page = (path) => existsSync(new URL(`../src/app${path}/page.tsx`, import.meta.url));
  assert.ok(page(urlMap.tools.method));
  assert.ok(!page("/tools/propagation-method-calculator"));
});

// Covers links, llms.txt and redirects: the old URL is gone on purpose and returns 404.
test("nothing in the repository uses the old name or URL", () => {
  const grep = spawnSync(
    "git",
    ["grep", "-il", "propagation.method.calculator", "--", ".", ":!scripts/test-propagation-method.mjs"],
    { cwd: new URL("..", import.meta.url), encoding: "utf8" },
  );
  assert.equal(grep.stdout, "");
  assert.equal(grep.status, 1); // git grep exits 1 when nothing matches
});
