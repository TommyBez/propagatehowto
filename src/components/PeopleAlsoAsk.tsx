import { InlineLinks } from "@/components/InlineLinks";
import type { FaqItem } from "@/lib/faq";

/** Visible People also ask accordion — pair with faqPageJsonLd for structured data. */
export function PeopleAlsoAsk({ faqs }: { faqs: FaqItem[] }) {
  if (faqs.length === 0) return null;
  return (
    <section className="paa" aria-label="People also ask">
      {faqs.map((faq) => (
        <details key={faq.question}>
          <summary>{faq.question}</summary>
          <p>
            <InlineLinks text={faq.answer} />
          </p>
        </details>
      ))}
    </section>
  );
}
