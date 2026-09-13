import Link from "next/link";

export function TableOfContents({
  headings,
}: {
  headings: { id: string; text: string; level: number }[];
}) {
  if (headings.length === 0) return null;
  const list = (
    <ol className="toc__list">
      {headings.map((heading) => (
        <li key={heading.id} data-level={heading.level}>
          <Link href={`#${heading.id}`}>{heading.text}</Link>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      {/* Desktop: sticky margin rail. */}
      <nav className="toc" aria-label="On this page">
        <p className="toc__label">On this page</p>
        {list}
      </nav>
      {/* Narrow screens: collapsed disclosure above the article (CSS swaps the two). */}
      <details className="toc toc--mobile">
        <summary>On this page</summary>
        {list}
      </details>
    </>
  );
}
