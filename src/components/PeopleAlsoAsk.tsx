import Link from "next/link";
import type { ReactNode } from "react";
import type { FaqItem } from "@/lib/faq";

const LINK_RE = /\[([^\]]+)\]\((\/[^)]+)\)/g;

function FaqAnswer({ answer }: { answer: string }) {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(LINK_RE.source, "g");
  while ((match = re.exec(answer)) !== null) {
    if (match.index > lastIndex) {
      parts.push(answer.slice(lastIndex, match.index));
    }
    parts.push(
      <Link key={`${match[2]}-${match.index}`} href={match[2]}>
        {match[1]}
      </Link>,
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < answer.length) {
    parts.push(answer.slice(lastIndex));
  }
  return <p>{parts}</p>;
}

/** Visible People also ask accordion — pair with faqPageJsonLd for structured data. */
export function PeopleAlsoAsk({ faqs }: { faqs: FaqItem[] }) {
  if (faqs.length === 0) return null;
  return (
    <section className="paa" aria-label="People also ask">
      {faqs.map((faq) => (
        <details key={faq.question}>
          <summary>{faq.question}</summary>
          <FaqAnswer answer={faq.answer} />
        </details>
      ))}
    </section>
  );
}
