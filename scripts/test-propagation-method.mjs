// Run with `npm run test:method` (Node 22.18+ strips the TypeScript types).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  METHODS,
  METHOD_LINK_LABELS,
  METHOD_TOOL_MESSAGES,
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
} from "../src/lib/propagation-method.ts";
import { isAllowedContentSlug, urlMap } from "../src/lib/site.ts";

const values = (options) => options.map((option) => option.value);

const combinations = PLANTS.flatMap(({ id: plant }) =>
  values(PREFERRED_METHOD_OPTIONS).flatMap((preferred) =>
    values(ROOTING_MEDIUM_OPTIONS).flatMap((medium) =>
      values(PLANT_CONDITION_OPTIONS).map((condition) => ({
        plant,
        preferred,
        medium,
        condition,
      })),
    ),
  ),
);

/** Every statement the result panel shows for a decision. */
const visibleStatements = (decision) => [
  ...selectedStatements(decision),
  ...resultNotes(decision),
  ...decision.notices.map((key) => noticeStatement(key, decision)),
  ...decision.alternatives.flatMap(alternativeStatements),
];

const noticeText = (input) => {
  const decision = choosePropagationMethod(input);
  return decision.notices.map((key) => noticeStatement(key, decision).text).join(" ");
};

test("matches the reference decision for all 1,152 combinations", () => {
  // decisions.tsv was written by the Python reference implementation, not by this module.
  const [, ...rows] = readFileSync(
    new URL("./fixtures/propagation-method/decisions.tsv", import.meta.url),
    "utf8",
  )
    .trimEnd()
    .split("\n");
  assert.equal(rows.length, 1152);
  const expected = new Map(
    rows.map((row) => {
      const cells = row.split("\t");
      return [cells.slice(0, 4).join("|"), cells.slice(4)];
    }),
  );
  assert.equal(expected.size, 1152);
  assert.equal(combinations.length, 1152);
  for (const input of combinations) {
    const key = Object.values(input).join("|");
    const decision = choosePropagationMethod(input);
    assert.equal(decision.status, "ok", key);
    assert.deepEqual(
      [
        decision.selected.kind,
        decision.rooting ?? "-",
        decision.alternatives.map((method) => method.kind).join(",") || "-",
        decision.notices.join(",") || "-",
      ],
      expected.get(key),
      key,
    );
  }
});

test("every combination links the plant guide first and only to pages on the site", () => {
  const tools = Object.values(urlMap.tools);
  for (const input of combinations) {
    const { plant, links, selected, rooting } = choosePropagationMethod(input);
    assert.equal(links[0], plant.guide);
    assert.equal(new Set(links).size, links.length);
    for (const link of METHODS[selected.kind].links) assert.ok(links.includes(link));
    assert.equal(links.includes("/water-propagation"), rooting === "water");
    assert.equal(links.includes("/soil-propagation"), rooting === "solid");
    for (const [index, link] of links.entries()) {
      assert.ok(tools.includes(link) || isAllowedContentSlug(link.slice(1)), link);
      if (index > 0) assert.ok(METHOD_LINK_LABELS[link], link);
    }
  }
});

test("water is only suggested where a source names the plant for it", () => {
  const inWater = new Set();
  for (const input of combinations) {
    const { plant, selected, rooting } = choosePropagationMethod(input);
    if (rooting !== "water") continue;
    assert.equal(input.medium, "water");
    assert.ok(selected.waterLine);
    inWater.add(plant.id);
  }
  assert.deepEqual([...inWater].sort(), ["coleus", "hoya", "monstera", "philodendron", "pothos"]);
});

test("result text is reader-facing and lists the sources it names", () => {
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
  for (const input of combinations) {
    const decision = choosePropagationMethod(input);
    const listed = resultSources(decision).map((id) => SOURCES[id].publisher);
    assert.ok(listed.length > 0);
    for (const { text, sources } of visibleStatements(decision)) {
      assert.doesNotMatch(text, /[{}[\]]|undefined|this tool|don't apply|apply only|always show|show both/i);
      const cited = sources.map((id) => SOURCES[id].publisher);
      for (const name of publishers) {
        assert.equal(
          text.includes(name),
          cited.some((entry) => entry.includes(name)),
          `${name}: ${text}`,
        );
      }
    }
  }
});

test("named cases", () => {
  const cases = [
    [{ plant: "pothos" }, "stem", "solid"],
    [{ plant: "pothos", medium: "water" }, "stem", "water"],
    [{ plant: "philodendron", preferred: "air" }, "air", null],
    [{ plant: "snake-plant", preferred: "leaf", condition: "variegated" }, "division", null],
    [{ plant: "spider-plant", condition: "no_plantlets" }, "division", null],
    [{ plant: "jade-plant", medium: "water" }, "stem_succulent", "solid"],
    [{ plant: "jade-plant", preferred: "leaf", condition: "variegated" }, "stem_succulent", "solid"],
    [{ plant: "rubber-plant", condition: "large_leggy" }, "air", null],
    [{ plant: "zz-plant", preferred: "leaf", medium: "water" }, "leaf_petiole", "solid"],
    [{ plant: "zz-plant", preferred: "leaf", medium: "solid" }, "leaf_petiole", "solid"],
    [{ plant: "peace-lily" }, "division", null],
  ];
  for (const [input, kind, rooting] of cases) {
    const decision = choosePropagationMethod(input);
    assert.equal(decision.selected.kind, kind, JSON.stringify(input));
    assert.equal(decision.rooting, rooting, JSON.stringify(input));
  }
});

test("only jade plant and Christmas cactus add the succulent sentence about water", () => {
  const sentence = "Iowa State says most succulents do not root well in a glass of water.";
  for (const input of combinations) {
    const succulent = ["jade-plant", "christmas-cactus"].includes(input.plant);
    assert.equal(
      noticeText(input).includes(sentence),
      succulent && input.medium === "water",
      JSON.stringify(input),
    );
  }
});

test("air layering has its own note when a rooting mix is chosen", () => {
  assert.match(
    noticeText({ plant: "rubber-plant", preferred: "air", medium: "solid" }),
    /^Air layering doesn't start from a cutting\. The stem roots in moist sphagnum moss/,
  );
  assert.match(
    noticeText({ plant: "peace-lily", medium: "solid" }),
    /It uses potting medium, as described in the peace lily guide\.$/,
  );
});

test("plant notes appear only when they apply", () => {
  const notes = (input) =>
    resultNotes(choosePropagationMethod(input))
      .map((note) => note.text)
      .join(" ");
  assert.equal(notes({ plant: "hoya" }), "");
  assert.match(notes({ plant: "hoya", preferred: "leaf" }), /will not form a vine/);
  assert.equal(notes({ plant: "rubber-plant" }), "");
  assert.match(notes({ plant: "rubber-plant", condition: "large_leggy" }), /"leggy,"/);
  assert.doesNotMatch(notes({ plant: "snake-plant" }), /leaf pattern/);
  assert.match(notes({ plant: "snake-plant", condition: "variegated" }), /leaf pattern/);
  assert.doesNotMatch(notes({ plant: "jade-plant" }), /variegated jade/);
  assert.match(notes({ plant: "jade-plant", condition: "variegated" }), /variegated jade/);
});

test("empty, unknown and invalid input never falls back to a plant", () => {
  const { empty, invalid } = METHOD_TOOL_MESSAGES;
  const outcome = (input) => choosePropagationMethod(input);
  assert.deepEqual(outcome({ plant: "" }), { status: "empty", message: empty });
  for (const plant of ["unknown", "Pothos", " pothos", "monstera-adansonii", "__proto__"]) {
    assert.deepEqual(outcome({ plant }), { status: "unknown", message: invalid }, plant);
  }
  for (const bad of [
    { preferred: "bad" },
    { preferred: "" },
    { medium: "soil" },
    { condition: "leggy" },
  ]) {
    assert.deepEqual(outcome({ plant: "pothos", ...bad }), { status: "invalid", message: invalid });
  }
});

test("plants are listed alphabetically with unique ids and guides", () => {
  const names = PLANTS.map((plant) => plant.name);
  assert.equal(names.length, 16);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, "en")));
  assert.equal(new Set(PLANTS.map((plant) => plant.id)).size, 16);
  assert.equal(new Set(PLANTS.map((plant) => plant.guide)).size, 16);
});
