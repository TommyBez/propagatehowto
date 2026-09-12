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
 * Keep soil-propagation / water-propagation / air-layering wiring in sync with the hub chooser.
 */
export const hubFaqs: FaqItem[] = [
  {
    question: "Can you root cuttings in just water?",
    answer:
      "Yes for many soft-stem houseplants when a node stays wet and leaves stay dry. Iowa State: change water one to two times each week; never let developing roots dry in air; transplant when roots are about 1 inch long. UMD: clean tap water; change at least twice a week or when cloudy. NCSU Wayne County: pot as soon as some roots develop so water roots do not sit until they rot. Full jar steps: [water propagation](/water-propagation). Easy first plant: [pothos](/how-to-propagate-pothos).",
  },
  {
    question: "How long do cuttings take to root?",
    answer:
      "There is no single week clock for every houseplant. Iowa State media protocol for many houseplant stem cuttings: roots often in 3 to 6 weeks; pot near about 1 inch of roots or more. Missouri Botanical Garden general water guide: often about 3 to 4 weeks to root for that page; pot when roots are 1 to 2 inches long or longer. UMD: adventitious roots can take several weeks. NCSU Wayne County: time differs greatly among plants; a gentle tug that meets resistance usually means roots have formed in mix. Warmth, bright indirect light, and clean water or lightly moist mix matter more than rushing. Species guides and method guides keep the attributed ranges; tighter week counts from blogs are not used here. Thick canes that struggle as bare cuttings may do better with [air layering](/air-layering).",
  },
  {
    question: "Which houseplants are easiest to propagate?",
    answer:
      "Beginners usually succeed with node cuttings of [pothos](/how-to-propagate-pothos) and [philodendron](/how-to-propagate-philodendron), spiderettes from [spider plant](/how-to-propagate-spider-plant), and division or leaf sections of [snake plant](/how-to-propagate-snake-plant). [Monstera](/how-to-propagate-monstera) works from a node cutting when the joint is present. Leaf-only pieces fail on vines that need a node. Illinois and Iowa State list many of these under stem cuttings, division, or specialized structures; open the species guide for the exact method.",
  },
  {
    question: "Do you need rooting hormone?",
    answer:
      "Optional for most easy houseplant cuttings. Illinois: many houseplants root so easily that hormone is not important; helpful for harder-to-root species. NCSU Wayne County: usually not necessary for houseplants. Iowa State: IBA or NAA products can promote roots; too much can slow rooting; keep powder stock clean. A clean cut, a node in contact with water or moist mix, and steady humidity matter more on soft vines. Hormone shows up more often on stubborn or woody stems, including [air layering](/air-layering).",
  },
  {
    question: "Do cuttings grow better in water or soil?",
    answer:
      "Neither wins for every cutting. Water makes roots easy to see. Soil or soilless mix skips the transplant step; UNL says perlite or vermiculite generally gives more satisfactory results than water; Illinois prefers media because water roots are often weak. Compare both on [water propagation](/water-propagation) and [soil propagation](/soil-propagation), then follow the species page for the plant on the shelf.",
  },
  {
    question: "Can you put cuttings straight into soil?",
    answer:
      "Yes. Stick a node into lightly moist drained mix, keep humidity up without cooking the cover in sun, and avoid soggy pots. Water jars are optional demos, not a required first stage. See [soil propagation](/soil-propagation). For thick woody stems that might rot as leafless sticks, root on the mother plant first with [air layering](/air-layering).",
  },
];
