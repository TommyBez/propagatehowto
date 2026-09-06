export type FaqItem = {
  question: string;
  answer: string;
};

/** Strip MDX/markdown to plain text suitable for FAQPage Answer.text. */
export function plainTextFromMarkdown(input: string): string {
  return input
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/<\/?[A-Za-z][^>]*>/g, "")
    .replace(/[*_~`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Hub PAA copy — shared by visible UI and FAQPage JSON-LD.
 * Link markdown `[label](/path)` renders as internal links in the UI and as label text in schema.
 * Keep soil-propagation / water-propagation / air-layering wiring in sync with hub TL;DR.
 */
export const hubFaqs: FaqItem[] = [
  {
    question: "Can you root cuttings in just water?",
    answer:
      "Yes. Many soft-stem houseplants root in a clean jar of water if a node stays submerged and leaves stay dry. Change the water about once or twice a week, then pot when roots are roughly an inch long. See the full [water propagation](/water-propagation) method, or start with [pothos](/how-to-propagate-pothos).",
  },
  {
    question: "How long do cuttings take to root?",
    answer:
      "Soft vines like pothos or philodendron often show roots in one to a few weeks. Woody stems and leaf cuttings can take a month or more. Warmth, bright indirect light, and clean water or lightly moist mix matter more than rushing. Thick canes that struggle as bare cuttings may do better with [air layering](/air-layering).",
  },
  {
    question: "Which houseplants are easiest to propagate?",
    answer:
      "Beginners usually succeed with node cuttings of [pothos](/how-to-propagate-pothos) and [philodendron](/how-to-propagate-philodendron), spiderette pups from [spider plant](/how-to-propagate-spider-plant), and division or leaf sections of [snake plant](/how-to-propagate-snake-plant). [Monstera](/how-to-propagate-monstera) works from a node cutting too, but it needs that joint. Leaf-only pieces fail.",
  },
  {
    question: "Do you need rooting hormone?",
    answer:
      "Optional for most easy houseplant cuttings. A clean cut, a node in contact with water or moist mix, and steady humidity matter more. Hormone can help stubborn or woody stems, especially when you [air-layer](/air-layering) a thick cane still attached to the plant.",
  },
  {
    question: "Do cuttings grow better in water or soil?",
    answer:
      "It depends on the plant and what you want to watch. Water makes roots easy to see. Soil skips the transplant step and often grows finer roots. Pick based on the species and whether you want a visible jar. Compare both on the [water propagation](/water-propagation) and [soil propagation](/soil-propagation) method pages.",
  },
  {
    question: "Can you put cuttings straight into soil?",
    answer:
      "Yes. Stick a node into lightly moist mix, keep humidity up, and avoid soggy pots. Water jars are optional demos, not a required first stage. See the full [soil propagation](/soil-propagation) guide. For thick woody stems that might rot as leafless sticks, root on the mother plant first with [air layering](/air-layering).",
  },
];
