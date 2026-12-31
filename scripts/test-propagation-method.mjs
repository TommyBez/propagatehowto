// Run with `npm run test:method` (Node 22.18+ strips the TypeScript types).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import matter from "gray-matter";
import { isAllowedContentSlug, urlMap } from "../src/lib/site.ts";

const SLUG = "propagation-method-by-plant";
const root = new URL("..", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const { data, content } = matter(read(`content/posts/${SLUG}.mdx`));

const IOWA = "Iowa State";
const NC = "NC State";
const NEBRASKA = "Nebraska Extension";
const WISCONSIN = "Wisconsin Extension";
const ILLINOIS = "Illinois Extension";
const CLEMSON = "Clemson Extension";
const MARYLAND = "University of Maryland Extension";
const MINNESOTA = "University of Minnesota";

/**
 * Per plant: start with, also works, water rooting (each method with its sources), guide, and what
 * its notes must cover.
 */
const EXPECTED = {
  "African violet": {
    start: [["Leaf petiole cutting", IOWA]],
    also: [["Division", NEBRASKA, IOWA]],
    guide: "/how-to-propagate-african-violet",
  },
  "Aloe vera": {
    start: [["Division or offsets", NC, IOWA]],
    guide: "/how-to-propagate-aloe",
  },
  "Baby rubber plant": {
    start: [["Leaf petiole cutting", NC, IOWA]],
    also: [
      ["Stem cutting", NC, NEBRASKA],
      ["division", NEBRASKA],
    ],
    guide: "/how-to-propagate-peperomia",
    notes: [/^Iowa State and Nebraska Extension describe peperomia in general/],
  },
  "Boston fern": {
    start: [["Division", NEBRASKA, IOWA]],
    also: [["Runners", NEBRASKA]],
    guide: "/how-to-propagate-boston-fern",
  },
  "Christmas cactus": {
    start: [["Stem cutting", NC, IOWA]],
    guide: "/how-to-propagate-christmas-cactus",
    notes: [/^Clemson Extension says .*May or June/, /^Iowa State says .*glass of water/],
  },
  Coleus: {
    start: [["Stem cutting", IOWA, ILLINOIS]],
    water: ["stem cutting", NC, MARYLAND],
    guide: "/how-to-propagate-coleus",
  },
  "Heartleaf philodendron": {
    start: [["Stem cutting", IOWA]],
    also: [["Air layering", CLEMSON]],
    water: ["stem cutting", MARYLAND],
    guide: "/how-to-propagate-philodendron",
    notes: [/heartleaf philodendron \(Philodendron hederaceum\)/],
  },
  "Jade plant": {
    start: [["Stem cutting", WISCONSIN, NEBRASKA]],
    also: [["Whole leaf cutting", IOWA]],
    guide: "/how-to-propagate-jade-plant",
    notes: [
      /^Wisconsin Extension says .*dry for a few days/,
      /^Variegated jade: NC State says .*use a stem cutting/,
      /^Iowa State says .*glass of water/,
    ],
  },
  Monstera: {
    start: [["Stem cutting", MINNESOTA]],
    also: [
      ["Air layering", WISCONSIN],
      ["division", MINNESOTA],
    ],
    water: ["stem cutting", MINNESOTA],
    guide: "/how-to-propagate-monstera",
    notes: [
      /^The University of Minnesota says .*division, as long as each division includes a node/,
      /^The University of Minnesota says .*lack a node/,
    ],
  },
  "Peace lily": {
    start: [["Division", IOWA, NEBRASKA]],
    guide: "/how-to-propagate-peace-lily",
  },
  Pothos: {
    start: [["Stem cutting", CLEMSON, IOWA]],
    water: ["stem cutting", CLEMSON, MARYLAND],
    guide: "/how-to-propagate-pothos",
    notes: [/^Clemson Extension says .*at least one node/],
  },
  "Rubber plant": {
    start: [["Stem cutting", ILLINOIS, IOWA]],
    also: [["Air layering", NC]],
    guide: "/how-to-propagate-rubber-plant",
    notes: [/^Large or leggy plant: Start with air layering instead\. Nebraska Extension says/],
  },
  "Snake plant": {
    start: [["Division", NEBRASKA, IOWA]],
    also: [["Leaf section cutting", IOWA, NC]],
    guide: "/how-to-propagate-snake-plant",
    notes: [/^Variegated leaves: Use division only\. Nebraska Extension says .*Iowa State also says/],
  },
  "Spider plant": {
    start: [["Plantlets", WISCONSIN]],
    also: [["Division", WISCONSIN, NEBRASKA]],
    guide: "/how-to-propagate-spider-plant",
    notes: [
      /^No plantlets: Start with division instead\. Wisconsin Extension says .*Nebraska Extension lists/,
    ],
  },
  "Wax plant": {
    start: [["Stem cutting", IOWA]],
    water: ["stem cutting", IOWA],
    guide: "/how-to-propagate-hoya",
    notes: [/^Leaf cuttings: NC State lists .*Iowa State says .*will not form a vine/],
  },
  "ZZ plant": {
    start: [["Division", NC, IOWA]],
    also: [["Leaf petiole cutting", IOWA]],
    guide: "/how-to-propagate-zz-plant",
  },
};
const PLANTS = Object.entries(EXPECTED);

const methods = (list) => list.map(([name]) => name).join(", ");
const cited = (list) => list.map(([name, ...by]) => `${name} (${by.join(", ")})`).join(", ");

/** The text under one H2, up to the next one. */
function section(heading) {
  const [, rest] = content.split(`\n## ${heading}\n`);
  assert.ok(rest, `missing section "${heading}"`);
  return rest.split(/\n## /)[0];
}

const rows = section("Propagation methods for 16 houseplants")
  .split("\n")
  .filter((line) => line.startsWith("| "))
  .slice(2)
  .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));

const plantSections = section("Where to start with each plant")
  .split(/\n### /)
  .slice(1)
  .map((block) => {
    const [name, ...paragraphs] = block.trim().split(/\n+/);
    return { name, paragraphs };
  });

test("the table and the sections list the 16 expected plants alphabetically", () => {
  const names = Object.keys(EXPECTED);
  assert.equal(names.length, 16);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, "en")));
  assert.deepEqual(rows.map(([plant]) => plant.replace(/ \(\*.+\*\)$/, "")), names);
  assert.deepEqual(plantSections.map(({ name }) => name), names);
  // The wrapper is what keeps the table from widening the page on phones.
  assert.match(content, /<div className="plant-methods-table">\n\n\| Plant \|[\s\S]*?\|\n\n<\/div>/);
});

for (const [index, [name, { start, also = [], water, guide, notes = [] }]] of PLANTS.entries()) {
  test(`${name}: table row, section and guide link`, () => {
    assert.deepEqual(rows[index].slice(1), [
      methods(start),
      methods(also) || "None",
      water ? `Yes, ${water[0]}` : "No",
      `[${name}](${guide})`,
    ]);

    const [startLine, alsoLine, waterLine, ...rest] = plantSections[index].paragraphs;
    const guideLine = rest.pop();
    assert.equal(startLine, `- **Start with:** ${cited(start)}`);
    assert.equal(alsoLine, `- **Also works:** ${cited(also) || "None listed here"}`);
    assert.equal(waterLine, `- **Water rooting listed:** ${water ? `Yes, ${cited([water])}` : "No"}`);
    assert.ok(guideLine.endsWith(`](${guide}).`), guideLine);
    assert.ok(isAllowedContentSlug(guide.slice(1)), guide);
    assert.ok(existsSync(new URL(`content/posts${guide}.mdx`, root)), guide);

    assert.equal(rest.length, notes.length);
    rest.forEach((note, i) => assert.match(note.replaceAll("*", ""), notes[i]));
  });
}

test("the sections of the guide are in order, with the disagreements closed by default", () => {
  assert.deepEqual(
    [...content.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading),
    [
      "Propagation methods for 16 houseplants",
      "Where to start with each plant",
      "More about these methods",
      "Water or potting mix?",
      "People also ask",
      "Sources",
    ],
  );
  assert.match(
    section("More about these methods"),
    /<details className="sources-disclosure">\n<summary>Where the university sources disagree<\/summary>/,
  );
  assert.equal(section("Sources").match(/<SourceFact /g).length, 24);
});

test("the guide is wired up like the others and never calls itself a tool", () => {
  assert.equal(data.slug, SLUG);
  assert.ok(urlMap.guides.includes(SLUG));
  assert.doesNotMatch(read(`content/posts/${SLUG}.mdx`).replace("relatedTools: []", ""), /\btools?\b|finder|calculator/i);
  for (const image of [data.image, data.ogImage, data.leadFigure.src]) {
    assert.ok(existsSync(new URL(`public${image}`, root)), image);
    assert.ok(read("public/images/CREDITS.md").includes(SLUG), image);
  }
  const llms = read("public/llms.txt");
  assert.ok(llms.includes(`https://www.propagatehowto.com/${SLUG})`));
  assert.ok(llms.includes(`https://www.propagatehowto.com/${SLUG}.md)`));
});

// Covers links, llms.txt and redirects: both old URLs are gone on purpose and return 404.
test("nothing in the repository uses the old names or URLs", () => {
  const grep = spawnSync(
    "git",
    ["grep", "-ilE", "propagation.method.(finder|calculator)", "--", ".", ":!scripts/test-propagation-method.mjs"],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(grep.stdout, "");
  assert.equal(grep.status, 1); // git grep exits 1 when nothing matches
});
