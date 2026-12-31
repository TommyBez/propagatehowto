/** Last-updated date for the tool page, its JSON-LD, and the sitemap. */
export const METHOD_TOOL_DATE = "2026-12-31";

export const METHOD_LABELS = {
  stem: "Stem cutting",
  leaf_petiole: "Leaf petiole cutting",
  leaf_whole: "Whole leaf cutting",
  leaf_section: "Leaf section cutting",
  division: "Division",
  offsets: "Division or offsets",
  plantlets: "Plantlets",
  runners: "Runners",
  air: "Air layering",
} as const;

export type MethodKind = keyof typeof METHOD_LABELS;

/** University sources behind the methods and notes below, in the order the page lists them. */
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

export type PlantMethod = {
  kind: MethodKind;
  /** Sources that name this method for this plant. */
  sources: readonly SourceId[];
  /** Present only when a source names this plant for rooting in water. */
  waterSources?: readonly SourceId[];
};

export type PlantNote = {
  /** The special case the note is about, when it doesn't apply to every plant of this kind. */
  label?: string;
  text: string;
  sources: readonly SourceId[];
};

export type Plant = {
  id: string;
  name: string;
  /** The name as written in the middle of a sentence. */
  inlineName: string;
  scientific: string;
  guide: string;
  /** Ordered: the first method is the starting point. */
  methods: readonly [PlantMethod, ...PlantMethod[]];
  notes?: readonly PlantNote[];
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
        sources: ["iowaAfricanViolet", "iowaLeafPetiole"],
      },
      {
        kind: "division",
        sources: ["nebraskaHousePlants", "iowaHouseplants"],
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
        sources: ["ncStateAloe", "iowaSucculents"],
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
        sources: ["ncStatePeperomia", "iowaLeafPetiole"],
      },
      {
        kind: "stem",
        sources: ["ncStatePeperomia", "nebraskaHousePlants"],
      },
      {
        kind: "division",
        sources: ["nebraskaHousePlants"],
      },
    ],
    notes: [
      {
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
        sources: ["nebraskaHousePlants", "iowaDivision"],
      },
      {
        kind: "runners",
        sources: ["nebraskaHousePlants"],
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
        kind: "stem",
        sources: ["ncStateSchlumbergera", "iowaStemTip"],
      },
    ],
    notes: [
      {
        text: "Clemson Extension says holiday cacti are easy to propagate by cuttings, which are taken in May or June.",
        sources: ["clemsonHolidayCacti"],
      },
      {
        text: "Iowa State says most succulents do not root well in a glass of water.",
        sources: ["iowaSucculents"],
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
        sources: ["iowaHouseplants", "illinoisPropagation"],
        waterSources: ["ncStateColeus", "marylandWater"],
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
        sources: ["iowaStemTip", "iowaHouseplants"],
        waterSources: ["marylandWater"],
      },
      {
        kind: "air",
        sources: ["clemsonPhilodendron"],
      },
    ],
    notes: [
      {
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
        kind: "stem",
        sources: ["wisconsinJade", "nebraskaHousePlants"],
      },
      {
        kind: "leaf_whole",
        sources: ["iowaSucculents"],
      },
    ],
    notes: [
      {
        text: "Wisconsin Extension says that when taking jade cuttings, it is best to allow the pieces to dry for a few days so the cut surface will be healed over and less likely to rot.",
        sources: ["wisconsinJade"],
      },
      {
        label: "Variegated jade",
        text: "NC State says that if it is a variegated jade, use a stem cutting to ensure you are preserving the genetic material that leads to the variation in leaf color.",
        sources: ["ncStateHandbook"],
      },
      {
        text: "Iowa State says most succulents do not root well in a glass of water.",
        sources: ["iowaSucculents"],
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
        sources: ["minnesotaMonstera"],
        waterSources: ["minnesotaMonstera"],
      },
      {
        kind: "air",
        sources: ["wisconsinMonstera"],
      },
      {
        kind: "division",
        sources: ["minnesotaMonstera"],
      },
    ],
    notes: [
      {
        text: "The University of Minnesota says Monstera deliciosa can easily be propagated from stem cuttings, air layering or division, as long as each division includes a node.",
        sources: ["minnesotaMonstera"],
      },
      {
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
        sources: ["iowaDivision", "nebraskaHousePlants"],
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
        sources: ["clemsonPothos", "iowaHouseplants"],
        waterSources: ["clemsonPothos", "marylandWater"],
      },
    ],
    notes: [
      {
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
        sources: ["illinoisPropagation", "iowaHouseplants"],
      },
      {
        kind: "air",
        sources: ["ncStateHandbook"],
      },
    ],
    notes: [
      {
        label: "Large or leggy plant",
        text: 'Start with air layering instead. Nebraska Extension says air layering is extremely useful in shortening certain plants which become "leggy," such as the rubber plant.',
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
        sources: ["nebraskaHousePlants", "iowaDivision"],
      },
      {
        kind: "leaf_section",
        sources: ["iowaLeafSection", "ncStateHandbook"],
      },
    ],
    notes: [
      {
        label: "Variegated leaves",
        text: "Use division only. Nebraska Extension says to use division rather than leaf cuttings to propagate variegated plants, such as sansevieria, because the non-variegated type is produced from leaf cuttings. Iowa State also says to propagate by division instead to maintain the leaf pattern.",
        sources: ["nebraskaHousePlants", "iowaLeafSection"],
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
        sources: ["wisconsinSpiderPlant"],
      },
      {
        kind: "division",
        sources: ["wisconsinSpiderPlant", "nebraskaHousePlants"],
      },
    ],
    notes: [
      {
        label: "No plantlets",
        text: "Start with division instead. Wisconsin Extension says larger spider plants can also be divided, and Nebraska Extension lists division for spider plant.",
        sources: ["wisconsinSpiderPlant", "nebraskaHousePlants"],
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
        sources: ["iowaHoyas"],
        waterSources: ["iowaHoyas"],
      },
    ],
    notes: [
      {
        label: "Leaf cuttings",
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
        sources: ["ncStateZz", "iowaDivision"],
      },
      {
        kind: "leaf_petiole",
        sources: ["iowaLeafPetiole"],
      },
    ],
  },
];

export type PlantAnswer = {
  startWith: string;
  /** Null when no other method is listed. */
  alsoWorks: string | null;
  waterRooting: string;
  /** Everything the answer relies on, without repeats. */
  sources: SourceId[];
};

/** What the picker card and the summary table say about a plant. */
export function plantAnswer({ methods, notes = [] }: Plant): PlantAnswer {
  const [first, ...others] = methods;
  const otherText = others.map(({ kind }) => METHOD_LABELS[kind].toLowerCase()).join(", ");
  const inWater = methods.find((method) => method.waterSources);
  return {
    startWith: METHOD_LABELS[first.kind],
    alsoWorks: otherText ? otherText[0].toUpperCase() + otherText.slice(1) : null,
    waterRooting: inWater ? `Yes, ${METHOD_LABELS[inWater.kind].toLowerCase()}` : "No",
    sources: [
      ...new Set([
        ...methods.flatMap(({ sources, waterSources = [] }) => [...sources, ...waterSources]),
        ...notes.flatMap(({ sources }) => sources),
      ]),
    ],
  };
}
