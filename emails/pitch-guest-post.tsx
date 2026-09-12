import { Link, Text } from "react-email";
import { EDITORS_EMAIL, PitchLayout, SITE_URL } from "./components/PitchLayout";

export const subject = "Guest post idea: indoor propagation mistakes that kill cuttings";

export type PitchGuestPostProps = {
  name?: string;
  angleNote?: string;
};

export default function PitchGuestPost({ name = "there", angleNote }: PitchGuestPostProps) {
  return (
    <PitchLayout preview={subject}>
      <Text className="mb-4 mt-0 text-base text-ink">{`Hi ${name},`}</Text>
      {angleNote ? <Text className="mb-4 mt-0 text-base text-ink">{angleNote}</Text> : null}
      <Text className="mb-4 mt-0 text-base text-ink">
        Would you take a practical guest post on the mistakes that stall houseplant cuttings (jar
        hygiene, light, early transplant), with one educational link back to our water-propagation
        guide?
      </Text>
      <Text className="mb-2 mt-0 text-base text-ink">Proposed outline:</Text>
      <Text className="mb-2 mt-0 text-base text-ink">1. Why cuttings stall before roots show</Text>
      <Text className="mb-2 mt-0 text-base text-ink">2. Water vs mix, when each fails</Text>
      <Text className="mb-2 mt-0 text-base text-ink">
        3. Light without a fancy meter (optional free DLI check)
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        4. Beginner plants that usually root well (pothos, spider plant, ZZ)
      </Text>
      <Text className="mb-2 mt-0 text-base text-ink">
        Site:{" "}
        <Link className="text-leaf underline" href={SITE_URL}>
          {SITE_URL}
        </Link>
      </Text>
      <Text className="mb-2 mt-0 text-base text-ink">
        Sample:{" "}
        <Link className="text-leaf underline" href="https://www.propagatehowto.com/water-propagation">
          https://www.propagatehowto.com/water-propagation
        </Link>
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        ZZ deep-dive (if useful):{" "}
        <Link className="text-leaf underline" href="https://www.propagatehowto.com/how-to-propagate-zz-plant">
          https://www.propagatehowto.com/how-to-propagate-zz-plant
        </Link>
      </Text>
      <Text className="mb-4 mt-0 text-base text-ink">
        Original, unpaid, not a product pitch. Happy to write to your word count and link rules.
      </Text>
      <Text className="mb-0 mt-0 text-base text-ink">
        Thanks,
        <br />
        Tommaso
        <br />
        Propagate How-To
        <br />
        <Link className="text-leaf underline" href={`mailto:${EDITORS_EMAIL}`}>
          {EDITORS_EMAIL}
        </Link>
      </Text>
    </PitchLayout>
  );
}

PitchGuestPost.PreviewProps = {
  name: "Jordan",
  angleNote: "Your readers already get careful how-tos; this would stay in that practical register.",
} satisfies PitchGuestPostProps;
