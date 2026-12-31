/** Publication and last-updated date for the tool page, its JSON-LD, and the sitemap. */
export const METHOD_TOOL_DATE = "2026-12-31";

export const PREFERRED_METHOD_OPTIONS = [
  { value: "any", label: "Any method" },
  { value: "stem", label: "Stem cutting" },
  { value: "leaf", label: "Leaf cutting" },
  { value: "division", label: "Division or offsets" },
  { value: "plantlets", label: "Plantlets or runners" },
  { value: "air", label: "Air layering" },
] as const;

export const ROOTING_MEDIUM_OPTIONS = [
  { value: "any", label: "No preference" },
  { value: "solid", label: "Soil or rooting mix" },
  { value: "water", label: "Water" },
] as const;

export const PLANT_CONDITION_OPTIONS = [
  { value: "none", label: "Nothing else" },
  { value: "variegated", label: "I want to keep its variegated leaf pattern" },
  { value: "large_leggy", label: "It's large or leggy" },
  { value: "no_plantlets", label: "My spider plant has no plantlets" },
] as const;

export type PreferredMethod = (typeof PREFERRED_METHOD_OPTIONS)[number]["value"];
export type RootingMedium = (typeof ROOTING_MEDIUM_OPTIONS)[number]["value"];
export type PlantCondition = (typeof PLANT_CONDITION_OPTIONS)[number]["value"];

type MethodDefinition = {
  label: string;
  group: Exclude<PreferredMethod, "any">;
  /** Method guides, most relevant first. Empty when the plant guide covers the method. */
  links: readonly string[];
  /** Cuttings get a rooting medium; the other methods do not. */
  cutting: boolean;
};

export const METHODS = {
  stem: {
    label: "Stem cutting",
    group: "stem",
    links: ["/petiole-vs-stem-cutting", "/what-is-a-node-on-a-plant", "/node-vs-internode"],
    cutting: true,
  },
  stem_succulent: {
    label: "Stem cutting",
    group: "stem",
    links: ["/petiole-vs-stem-cutting"],
    cutting: true,
  },
  leaf_petiole: {
    label: "Leaf petiole cutting",
    group: "leaf",
    links: ["/leaf-cuttings", "/petiole-vs-stem-cutting"],
    cutting: true,
  },
  leaf_whole: {
    label: "Whole leaf cutting",
    group: "leaf",
    links: ["/leaf-cuttings"],
    cutting: true,
  },
  leaf_section: {
    label: "Leaf section cutting",
    group: "leaf",
    links: ["/leaf-cuttings"],
    cutting: true,
  },
  division: {
    label: "Division",
    group: "division",
    links: ["/how-to-divide-houseplants"],
    cutting: false,
  },
  offsets: {
    label: "Division or offsets",
    group: "division",
    links: ["/how-to-divide-houseplants"],
    cutting: false,
  },
  plantlets: { label: "Plantlets", group: "plantlets", links: [], cutting: false },
  runners: { label: "Runners", group: "plantlets", links: [], cutting: false },
  air: { label: "Air layering", group: "air", links: ["/air-layering"], cutting: false },
} as const satisfies Record<string, MethodDefinition>;

export type MethodKind = keyof typeof METHODS;

export const METHOD_LINK_LABELS: Record<string, string> = {
  "/petiole-vs-stem-cutting": "Petiole vs. stem cutting",
  "/what-is-a-node-on-a-plant": "What is a node on a plant",
  "/node-vs-internode": "Node vs. internode",
  "/aerial-root-vs-node": "Aerial root vs. node",
  "/leaf-cuttings": "Leaf cuttings",
  "/how-to-divide-houseplants": "How to divide houseplants",
  "/air-layering": "Air layering",
  "/water-propagation": "Water propagation",
  "/tools/propagation-water": "Water change calculator",
  "/soil-propagation": "Soil propagation",
};

/** University sources behind the statements below, in the order the page lists them. */
export const SOURCES = {
  clemsonPothos: {
    title: "How to Grow Pothos Indoors",
    publisher: "Clemson Extension",
    url: "https://hgic.clemson.edu/factsheet/how-to-grow-pothos-indoors-epipremnum-spp-care-cultivars-and-common-problems/",
  },
  iowaHouseplants: {
    title: "Propagating Houseplants",
    publisher: "Iowa State University Extension",
    url: "https://yardandgarden.extension.iastate.edu/how-to/propagating-houseplants",
  },
  marylandWater: {
    title: "Make More Plants From Cuttings: 5 Plants That Root Easily in Water",
    publisher: "University of Maryland Extension",
    url: "https://marylandgrows.umd.edu/2017/11/20/make-more-plants-from-cuttings-5-plants-that-root-easily-in-water/",
  },
  iowaStemTip: {
    title: "How to Propagate Houseplants by Stem Tip Cuttings",
    publisher: "Iowa State University Extension",
    url: "https://yardandgarden.extension.iastate.edu/how-to/how-propagate-houseplants-stem-tip-cuttings",
  },
  clemsonPhilodendron: {
    title: "Philodendron",
    publisher: "Clemson Extension",
    url: "https://hgic.clemson.edu/factsheet/philodendron-pothos-monstera/",
  },
  minnesotaMonstera: {
    title: "Monstera deliciosa",
    publisher: "University of Minnesota Extension",
    url: "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/propagating-monstera-deliciosa",
  },
  wisconsinMonstera: {
    title: "Swiss-Cheese Plant, Monstera deliciosa",
    publisher: "University of Wisconsin–Madison Extension",
    url: "https://hort.extension.wisc.edu/articles/monstera-deliciosa/",
  },
  iowaHoyas: {
    title: "All About Hoyas",
    publisher: "Iowa State University Extension",
    url: "https://yardandgarden.extension.iastate.edu/how-to/all-about-hoyas",
  },
  ncStateHandbook: {
    title: "Extension Gardener Handbook: 13. Propagation",
    publisher: "NC State Extension",
    url: "https://content.ces.ncsu.edu/extension-gardener-handbook/13-propagation",
  },
  illinoisPropagation: {
    title: "Propagation",
    publisher: "Illinois Extension",
    url: "https://extension.illinois.edu/houseplants/propagation",
  },
  nebraskaHousePlants: {
    title: "Propagating House Plants",
    publisher: "University of Nebraska–Lincoln Extension",
    url: "https://extensionpublications.unl.edu/assets/html/g1853/build/g1853.htm",
  },
  iowaSucculents: {
    title: "How to Propagate Succulents",
    publisher: "Iowa State University Extension",
    url: "https://yardandgarden.extension.iastate.edu/how-to/how-propagate-succulents",
  },
  wisconsinSpiderPlant: {
    title: "Spider plant, Chlorophytum comosum",
    publisher: "University of Wisconsin–Madison Extension",
    url: "https://hort.extension.wisc.edu/articles/spider-plant-chlorophytum-comosum/",
  },
  wisconsinJade: {
    title: "Jade Plant, Crassula ovata",
    publisher: "University of Wisconsin–Madison Extension",
    url: "https://hort.extension.wisc.edu/articles/jade-plant-crassula-ovata/",
  },
  ncStateAloe: {
    title: "Aloe vera",
    publisher: "NC State Extension",
    url: "https://plants.ces.ncsu.edu/plants/aloe-vera/",
  },
  iowaDivision: {
    title: "How to Propagate Houseplants by Division and Offsets",
    publisher: "Iowa State University Extension",
    url: "https://yardandgarden.extension.iastate.edu/how-to/how-propagate-houseplants-division-and-offsets",
  },
  ncStateZz: {
    title: "Zamioculcas zamiifolia",
    publisher: "NC State Extension",
    url: "https://plants.ces.ncsu.edu/plants/zamioculcas-zamiifolia/",
  },
  iowaLeafPetiole: {
    title: "How to Propagate Houseplants by Leaf Petiole Cuttings",
    publisher: "Iowa State University Extension",
    url: "https://yardandgarden.extension.iastate.edu/how-to/how-propagate-houseplants-leaf-petiole-cuttings",
  },
  iowaAfricanViolet: {
    title: "How can I propagate an African violet?",
    publisher: "Iowa State University Extension",
    url: "https://yardandgarden.extension.iastate.edu/faq/how-can-i-propagate-african-violet",
  },
  ncStatePeperomia: {
    title: "Peperomia obtusifolia",
    publisher: "NC State Extension",
    url: "https://plants.ces.ncsu.edu/plants/peperomia-obtusifolia/",
  },
  ncStateColeus: {
    title: "Coleus scutellarioides",
    publisher: "NC State Extension",
    url: "https://plants.ces.ncsu.edu/plants/coleus-scutellarioides/",
  },
  ncStateSchlumbergera: {
    title: "Schlumbergera",
    publisher: "NC State Extension",
    url: "https://plants.ces.ncsu.edu/plants/schlumbergera/",
  },
  clemsonHolidayCacti: {
    title: "Thanksgiving & Christmas Cacti",
    publisher: "Clemson Extension",
    url: "https://hgic.clemson.edu/factsheet/thanksgiving-christmas-cacti/",
  },
  iowaLeafSection: {
    title: "How to Propagate Houseplants by Leaf Section Cuttings",
    publisher: "Iowa State University Extension",
    url: "https://yardandgarden.extension.iastate.edu/how-to/how-propagate-houseplants-leaf-section-cuttings",
  },
} as const;

export type SourceId = keyof typeof SOURCES;

/** One reader-facing statement and the sources it names. */
export type Statement = { text: string; sources: readonly SourceId[] };

export type PlantMethod = {
  kind: MethodKind;
  line: Statement;
  /** Present only when a source names this plant for rooting in water. */
  waterLine?: Statement;
  /** Extra detail shown wherever this method is shown. */
  detail?: Statement;
};

type NoteTrigger = "always" | "prefers_leaf" | Exclude<PlantCondition, "none">;

export type Plant = {
  id: string;
  name: string;
  /** The name as written in the middle of a sentence. */
  inlineName: string;
  scientific: string;
  guide: string;
  /** Ordered: the first method is the default starting point. */
  methods: readonly [PlantMethod, ...PlantMethod[]];
  notes?: readonly (Statement & { when: NoteTrigger })[];
};

/** Alphabetical by displayed name. */
export const PLANTS: readonly Plant[] = [
  {
    id: "african-violet",
    name: "African violet",
    inlineName: "African violet",
    scientific: "Streptocarpus ionanthus",
    guide: "/how-to-propagate-african-violet",
    methods: [
      {
        kind: "leaf_petiole",
        line: {
          text: "Iowa State says African violets are easily propagated by leaf cuttings, and that leaf petiole cuttings work well for species such as African violet, peperomia, and ZZ plant.",
          sources: ["iowaAfricanViolet", "iowaLeafPetiole"],
        },
      },
      {
        kind: "division",
        line: {
          text: "Nebraska Extension lists whole leaf cuttings and division for African violet, and Iowa State marks leaf cuttings and division in its species table.",
          sources: ["nebraskaHousePlants", "iowaHouseplants"],
        },
      },
    ],
  },
  {
    id: "aloe",
    name: "Aloe vera",
    inlineName: "aloe vera",
    scientific: "Aloe vera",
    guide: "/how-to-propagate-aloe",
    methods: [
      {
        kind: "offsets",
        line: {
          text: "NC State says aloe vera spreads by offsets and that propagation can be done by division. Iowa State lists aloe among the succulents that propagate well by offsets and division.",
          sources: ["ncStateAloe", "iowaSucculents"],
        },
      },
    ],
  },
  {
    id: "peperomia",
    name: "Baby rubber plant",
    inlineName: "baby rubber plant",
    scientific: "Peperomia obtusifolia",
    guide: "/how-to-propagate-peperomia",
    methods: [
      {
        kind: "leaf_petiole",
        line: {
          text: "NC State lists leaf cutting and stem cutting for Peperomia obtusifolia, and Iowa State says leaf petiole cuttings work well for species such as African violet, peperomia, and ZZ plant.",
          sources: ["ncStatePeperomia", "iowaLeafPetiole"],
        },
      },
      {
        kind: "stem",
        line: {
          text: "NC State lists stem cutting for Peperomia obtusifolia, and Nebraska Extension lists tip cuttings for peperomia.",
          sources: ["ncStatePeperomia", "nebraskaHousePlants"],
        },
      },
      {
        kind: "division",
        line: {
          text: "Nebraska Extension lists division for peperomia.",
          sources: ["nebraskaHousePlants"],
        },
      },
    ],
    notes: [
      {
        when: "always",
        text: "Iowa State and Nebraska Extension describe peperomia in general, and NC State describes Peperomia obtusifolia.",
        sources: ["iowaLeafPetiole", "nebraskaHousePlants", "ncStatePeperomia"],
      },
    ],
  },
  {
    id: "boston-fern",
    name: "Boston fern",
    inlineName: "Boston fern",
    scientific: "Nephrolepis exaltata",
    guide: "/how-to-propagate-boston-fern",
    methods: [
      {
        kind: "division",
        line: {
          text: "Nebraska Extension lists division and runners for Boston fern, and Iowa State lists Boston fern among houseplants propagated by division and offsets.",
          sources: ["nebraskaHousePlants", "iowaDivision"],
        },
      },
      {
        kind: "runners",
        line: {
          text: "Nebraska Extension lists runners for Boston fern. It says to place the leafy cluster of the runners in contact with a soilless potting medium in a second pot, and to cut the new plant free from the runner when roots have developed.",
          sources: ["nebraskaHousePlants"],
        },
      },
    ],
  },
  {
    id: "christmas-cactus",
    name: "Christmas cactus",
    inlineName: "Christmas cactus",
    scientific: "Schlumbergera",
    guide: "/how-to-propagate-christmas-cactus",
    methods: [
      {
        kind: "stem_succulent",
        line: {
          text: "NC State says Schlumbergera may be propagated by stem or root cuttings, and Iowa State lists holiday cactus among houseplants propagated by stem tip cuttings.",
          sources: ["ncStateSchlumbergera", "iowaStemTip"],
        },
      },
    ],
    notes: [
      {
        when: "always",
        text: "Clemson Extension says holiday cacti are easy to propagate by cuttings, which are taken in May or June.",
        sources: ["clemsonHolidayCacti"],
      },
    ],
  },
  {
    id: "coleus",
    name: "Coleus",
    inlineName: "coleus",
    scientific: "Coleus scutellarioides",
    guide: "/how-to-propagate-coleus",
    methods: [
      {
        kind: "stem",
        line: {
          text: "Iowa State marks stem cuttings for coleus in its species table, and Illinois Extension lists stem cuttings for coleus.",
          sources: ["iowaHouseplants", "illinoisPropagation"],
        },
        waterLine: {
          text: "NC State says coleus cuttings are easily rooted in water or clean potting soil, and University of Maryland Extension lists coleus among plants that root easily in water.",
          sources: ["ncStateColeus", "marylandWater"],
        },
      },
    ],
  },
  {
    id: "philodendron",
    name: "Heartleaf philodendron",
    inlineName: "heartleaf philodendron",
    scientific: "Philodendron hederaceum",
    guide: "/how-to-propagate-philodendron",
    methods: [
      {
        kind: "stem",
        line: {
          text: "Iowa State lists heartleaf philodendron among houseplants propagated by stem tip cuttings, and its species table marks stem cuttings for it.",
          sources: ["iowaStemTip", "iowaHouseplants"],
        },
        waterLine: {
          text: "University of Maryland Extension lists heartleaf philodendron among plants that can be propagated from stem cuttings placed in clean, plain tap water.",
          sources: ["marylandWater"],
        },
      },
      {
        kind: "air",
        line: {
          text: "Clemson Extension says philodendrons may be propagated at any season from stem cuttings, or by air layering.",
          sources: ["clemsonPhilodendron"],
        },
      },
    ],
    notes: [
      {
        when: "always",
        text: "These methods are for heartleaf philodendron (Philodendron hederaceum).",
        sources: [],
      },
    ],
  },
  {
    id: "jade-plant",
    name: "Jade plant",
    inlineName: "jade plant",
    scientific: "Crassula ovata",
    guide: "/how-to-propagate-jade-plant",
    methods: [
      {
        kind: "stem_succulent",
        line: {
          text: "Wisconsin Extension says jade plant is especially easy to propagate from stem or leaf cuttings, and Nebraska Extension lists tip cuttings and stem cuttings.",
          sources: ["wisconsinJade", "nebraskaHousePlants"],
        },
      },
      {
        kind: "leaf_whole",
        line: {
          text: "Iowa State lists Crassula among the succulents that propagate well from whole leaf cuttings.",
          sources: ["iowaSucculents"],
        },
      },
    ],
    notes: [
      {
        when: "always",
        text: "Wisconsin Extension says that when taking jade cuttings, it is best to allow the pieces to dry for a few days so the cut surface will be healed over and less likely to rot.",
        sources: ["wisconsinJade"],
      },
      {
        when: "variegated",
        text: "NC State says that if it is a variegated jade, use a stem cutting to ensure you are preserving the genetic material that leads to the variation in leaf color.",
        sources: ["ncStateHandbook"],
      },
    ],
  },
  {
    id: "monstera",
    name: "Monstera",
    inlineName: "Monstera",
    scientific: "Monstera deliciosa",
    guide: "/how-to-propagate-monstera",
    methods: [
      {
        kind: "stem",
        line: {
          text: "The University of Minnesota says Monstera deliciosa can easily be propagated from stem cuttings, air layering or division, as long as each division includes a node.",
          sources: ["minnesotaMonstera"],
        },
        waterLine: {
          text: "The University of Minnesota says Monstera cuttings can be rooted in plain water.",
          sources: ["minnesotaMonstera"],
        },
      },
      {
        kind: "air",
        line: {
          text: "Wisconsin Extension says to propagate Monstera deliciosa from stem cuttings from mature plants or by air layering or simple layering any time of the year.",
          sources: ["wisconsinMonstera"],
        },
      },
      {
        kind: "division",
        line: {
          text: "The University of Minnesota lists division for Monstera deliciosa, as long as each division includes a node.",
          sources: ["minnesotaMonstera"],
        },
      },
    ],
    notes: [
      {
        when: "always",
        text: "The University of Minnesota says Monstera deliciosa cuttings that lack a node and axillary bud, such as the leaves, will not produce new growth and ultimately will rot. These methods are for Monstera deliciosa.",
        sources: ["minnesotaMonstera"],
      },
    ],
  },
  {
    id: "peace-lily",
    name: "Peace lily",
    inlineName: "peace lily",
    scientific: "Spathiphyllum",
    guide: "/how-to-propagate-peace-lily",
    methods: [
      {
        kind: "division",
        line: {
          text: "Iowa State lists peace lily among houseplants propagated by division and offsets, and Nebraska Extension lists division for peace lily.",
          sources: ["iowaDivision", "nebraskaHousePlants"],
        },
      },
    ],
  },
  {
    id: "pothos",
    name: "Pothos",
    inlineName: "pothos",
    scientific: "Epipremnum aureum",
    guide: "/how-to-propagate-pothos",
    methods: [
      {
        kind: "stem",
        line: {
          text: "Clemson Extension says pothos stem cuttings can be easily rooted when placed in soil or water, and Iowa State lists stem cuttings for pothos.",
          sources: ["clemsonPothos", "iowaHouseplants"],
        },
        waterLine: {
          text: "Clemson Extension says pothos stem cuttings can be easily rooted in soil or water, and University of Maryland Extension lists golden pothos among plants that root easily in water.",
          sources: ["clemsonPothos", "marylandWater"],
        },
      },
    ],
    notes: [
      {
        when: "always",
        text: "Clemson Extension says pothos stem cuttings should have at least one node to root properly.",
        sources: ["clemsonPothos"],
      },
    ],
  },
  {
    id: "rubber-plant",
    name: "Rubber plant",
    inlineName: "rubber plant",
    scientific: "Ficus elastica",
    guide: "/how-to-propagate-rubber-plant",
    methods: [
      {
        kind: "stem",
        line: {
          text: "Illinois Extension lists stem cuttings and air layering for rubber plant, and Iowa State marks stem cuttings and layering in its species table.",
          sources: ["illinoisPropagation", "iowaHouseplants"],
        },
      },
      {
        kind: "air",
        line: {
          text: "NC State says air layering can be used to propagate large, overgrown houseplants such as rubber plants that have lost most of their lower leaves.",
          sources: ["ncStateHandbook"],
        },
      },
    ],
    notes: [
      {
        when: "large_leggy",
        text: 'Nebraska Extension says air layering is extremely useful in shortening certain plants which become "leggy," such as the rubber plant.',
        sources: ["nebraskaHousePlants"],
      },
    ],
  },
  {
    id: "snake-plant",
    name: "Snake plant",
    inlineName: "snake plant",
    scientific: "Dracaena trifasciata",
    guide: "/how-to-propagate-snake-plant",
    methods: [
      {
        kind: "division",
        line: {
          text: "Nebraska Extension lists leaf section cuttings and division for snake plant, and Iowa State lists division among houseplants propagated by division and offsets.",
          sources: ["nebraskaHousePlants", "iowaDivision"],
        },
      },
      {
        kind: "leaf_section",
        line: {
          text: "Iowa State says leaf section cuttings work well for species such as snake plant, and NC State says the snake plant can be propagated by cutting the long leaves into pieces.",
          sources: ["iowaLeafSection", "ncStateHandbook"],
        },
      },
    ],
    notes: [
      {
        when: "always",
        text: "Nebraska Extension says to use division rather than leaf cuttings to propagate variegated plants, such as sansevieria, because the non-variegated type is produced from leaf cuttings.",
        sources: ["nebraskaHousePlants"],
      },
      {
        when: "variegated",
        text: "Iowa State also says to propagate by division instead to maintain the leaf pattern.",
        sources: ["iowaLeafSection"],
      },
    ],
  },
  {
    id: "spider-plant",
    name: "Spider plant",
    inlineName: "spider plant",
    scientific: "Chlorophytum comosum",
    guide: "/how-to-propagate-spider-plant",
    methods: [
      {
        kind: "plantlets",
        line: {
          text: 'Wisconsin Extension says spider plants are extremely easy to propagate by planting the "spiders" or plantlets that succeed the flowers in their own pots.',
          sources: ["wisconsinSpiderPlant"],
        },
        detail: {
          text: "Wisconsin Extension describes setting the plantlet, still attached to the mother plant, on potting medium to root before severing it, or potting up a plantlet that has already started developing roots.",
          sources: ["wisconsinSpiderPlant"],
        },
      },
      {
        kind: "division",
        line: {
          text: "Wisconsin Extension says larger spider plants can also be divided, and Nebraska Extension lists division and runners for spider plant.",
          sources: ["wisconsinSpiderPlant", "nebraskaHousePlants"],
        },
      },
    ],
  },
  {
    id: "hoya",
    name: "Wax plant",
    inlineName: "wax plant",
    scientific: "Hoya carnosa",
    guide: "/how-to-propagate-hoya",
    methods: [
      {
        kind: "stem",
        line: {
          text: "Iowa State says stem cuttings are the most reliable method of propagation for hoyas.",
          sources: ["iowaHoyas"],
        },
        waterLine: {
          text: "Iowa State says to remove the lowest leaves after taking a hoya cutting and place the node into water, moist sphagnum, or a light propagation mix.",
          sources: ["iowaHoyas"],
        },
      },
    ],
    notes: [
      {
        when: "prefers_leaf",
        text: "NC State lists hoya among the plants that can be propagated by leaf petiole cuttings. Iowa State says hoya leaf cuttings will often root, but will not form a vine unless a node is also attached.",
        sources: ["ncStateHandbook", "iowaHoyas"],
      },
    ],
  },
  {
    id: "zz-plant",
    name: "ZZ plant",
    inlineName: "ZZ plant",
    scientific: "Zamioculcas zamiifolia",
    guide: "/how-to-propagate-zz-plant",
    methods: [
      {
        kind: "division",
        line: {
          text: "NC State says to propagate ZZ plant by division or leaf cutting, and Iowa State lists ZZ plant among houseplants propagated by division and offsets.",
          sources: ["ncStateZz", "iowaDivision"],
        },
      },
      {
        kind: "leaf_petiole",
        line: {
          text: "Iowa State says leaf petiole cuttings work well for species such as African violet, peperomia, and ZZ plant.",
          sources: ["iowaLeafPetiole"],
        },
      },
    ],
  },
];

export const METHOD_TOOL_MESSAGES = {
  empty: "Choose a plant to see how to propagate it.",
  invalid:
    "That choice isn't one of the options here. The table of 16 houseplants below lists every plant and its methods.",
} as const;

export type NoticeKey =
  | "condition_not_applied"
  | "preferred_method_not_listed"
  | "water_not_listed"
  | "non_cutting_method";

/** Raw form values. Anything outside the option lists is reported, never coerced. */
export type MethodInput = {
  plant: string;
  preferred?: string;
  medium?: string;
  condition?: string;
};

export type MethodDecision = {
  status: "ok";
  plant: Plant;
  preferred: PreferredMethod;
  condition: PlantCondition;
  selected: PlantMethod;
  /** Null when the method does not start from a cutting. */
  rooting: Exclude<RootingMedium, "any"> | null;
  alternatives: PlantMethod[];
  notices: NoticeKey[];
  /** The plant guide first, then the method and rooting guides. */
  links: string[];
};

export type MethodOutcome =
  | MethodDecision
  | { status: "empty" | "unknown" | "invalid"; message: string };

function isOption<T extends string>(
  options: readonly { value: T }[],
  value: string,
): value is T {
  return options.some((option) => option.value === value);
}

/** Applies the plant condition, or reports that it changes nothing for this plant. */
function methodsForCondition(
  plant: Plant,
  condition: PlantCondition,
): { methods: PlantMethod[]; applied: boolean } {
  const methods = [...plant.methods];
  const only = (kind: MethodKind) => ({
    methods: methods.filter((method) => method.kind === kind),
    applied: true,
  });
  if (condition === "none") return { methods, applied: true };
  if (condition === "variegated" && plant.id === "snake-plant") return only("division");
  if (condition === "variegated" && plant.id === "jade-plant") return only("stem_succulent");
  if (condition === "no_plantlets" && plant.id === "spider-plant") return only("division");
  if (condition === "large_leggy" && plant.id === "rubber-plant") {
    const isAir = (method: PlantMethod) => method.kind === "air";
    return {
      methods: [...methods.filter(isAir), ...methods.filter((method) => !isAir(method))],
      applied: true,
    };
  }
  return { methods, applied: false };
}

/** Condition first, then preferred method, then rooting medium. */
export function choosePropagationMethod({
  plant: plantId,
  preferred = "any",
  medium = "any",
  condition = "none",
}: MethodInput): MethodOutcome {
  if (!plantId) return { status: "empty", message: METHOD_TOOL_MESSAGES.empty };
  const plant = PLANTS.find((entry) => entry.id === plantId);
  if (!plant) return { status: "unknown", message: METHOD_TOOL_MESSAGES.invalid };
  if (
    !isOption(PREFERRED_METHOD_OPTIONS, preferred) ||
    !isOption(ROOTING_MEDIUM_OPTIONS, medium) ||
    !isOption(PLANT_CONDITION_OPTIONS, condition)
  ) {
    return { status: "invalid", message: METHOD_TOOL_MESSAGES.invalid };
  }

  const notices: NoticeKey[] = [];
  const { methods, applied } = methodsForCondition(plant, condition);
  if (!applied) notices.push("condition_not_applied");

  let candidates = methods;
  if (preferred !== "any") {
    const matches = methods.filter((method) => METHODS[method.kind].group === preferred);
    if (matches.length > 0) candidates = matches;
    else notices.push("preferred_method_not_listed");
  }

  const inWater =
    medium === "water" ? candidates.find((method) => method.waterLine) : undefined;
  const selected = inWater ?? candidates[0];
  const { cutting, links: methodLinks } = METHODS[selected.kind];
  const rooting = !cutting ? null : inWater ? "water" : "solid";
  if (medium === "water" && !inWater) notices.push("water_not_listed");
  if (medium === "solid" && !cutting) notices.push("non_cutting_method");

  const links: string[] = [plant.guide, ...methodLinks];
  if (rooting === "water") links.push("/water-propagation", "/tools/propagation-water");
  if (rooting === "solid") links.push("/soil-propagation");
  if (plant.id === "pothos" && selected.kind === "stem") links.push("/aerial-root-vs-node");

  return {
    status: "ok",
    plant,
    preferred,
    condition,
    selected,
    rooting,
    alternatives: methods.filter((method) => method !== selected),
    notices,
    links,
  };
}

/** Plants whose "water not listed" notice adds what Iowa State says about succulents. */
const SUCCULENT_WATER_NOTE_PLANTS = ["jade-plant", "christmas-cactus"];

export function noticeStatement(key: NoticeKey, decision: MethodDecision): Statement {
  const { plant, preferred, selected } = decision;
  switch (key) {
    case "condition_not_applied":
      return {
        text: `This option changes the suggestion only for snake plants, jade plants, rubber plants and spider plants. For ${plant.inlineName}, the methods stay the same. The ${plant.inlineName} guide has more detail.`,
        sources: [],
      };
    case "preferred_method_not_listed": {
      const label = PREFERRED_METHOD_OPTIONS.find((option) => option.value === preferred)?.label;
      return {
        text: `${label} isn't among the methods listed here for ${plant.inlineName} with your choices. Here are the methods that are listed.`,
        sources: [],
      };
    }
    case "water_not_listed": {
      const text = `Water rooting isn't one of the options listed here for ${plant.inlineName} with your choices.`;
      return SUCCULENT_WATER_NOTE_PLANTS.includes(plant.id)
        ? {
            text: `${text} Iowa State says most succulents do not root well in a glass of water.`,
            sources: ["iowaSucculents"],
          }
        : { text, sources: [] };
    }
    case "non_cutting_method":
      return {
        text:
          selected.kind === "air"
            ? "Air layering doesn't start from a cutting. The stem roots in moist sphagnum moss while it is still attached to the plant."
            : `The method suggested here doesn't start from a cutting. It uses potting medium, as described in the ${plant.inlineName} guide.`,
        sources: [],
      };
  }
}

/** Plant notes that apply to this result. */
export function resultNotes({ plant, preferred, condition }: MethodDecision): Statement[] {
  return (plant.notes ?? []).filter(
    ({ when }) =>
      when === "always" ||
      when === condition ||
      (when === "prefers_leaf" && preferred === "leaf"),
  );
}

/** What to say about the starting method in the chosen rooting medium. */
export function selectedStatements({ selected, rooting }: MethodDecision): Statement[] {
  const line = rooting === "water" && selected.waterLine ? selected.waterLine : selected.line;
  return selected.detail ? [line, selected.detail] : [line];
}

/** What to say about another method, covering every rooting medium listed for it. */
export function alternativeStatements(method: PlantMethod): Statement[] {
  return [method.line, method.waterLine, method.detail].filter((entry) => entry !== undefined);
}

/** Sources behind everything the result says, without repeats. */
export function resultSources(decision: MethodDecision): SourceId[] {
  const statements = [
    ...selectedStatements(decision),
    ...resultNotes(decision),
    ...decision.notices.map((key) => noticeStatement(key, decision)),
    ...decision.alternatives.flatMap(alternativeStatements),
  ];
  return [...new Set(statements.flatMap((statement) => statement.sources))];
}
