import Link from "next/link";

export function TableOfContents({
  headings,
}: {
  headings: { id: string; text: string; level: number }[];
}) {
  if (headings.length === 0) return null;
  return (
    <nav className="toc" aria-label="On this page">
      <p className="toc__label">On this page</p>
      <ol className="toc__list">
        {headings.map((heading) => (
          <li key={heading.id} data-level={heading.level}>
            <Link href={`#${heading.id}`}>{heading.text}</Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
