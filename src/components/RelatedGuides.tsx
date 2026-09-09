import Link from "next/link";
import type { Post } from "@/lib/posts";

export function RelatedGuides({
  posts,
  hub,
  avocadoOnlyHub = false,
}: {
  posts: Post[];
  hub?: { href: string; label: string };
  /** Avocado seed page: hub only — no species/method cross-links. */
  avocadoOnlyHub?: boolean;
}) {
  const list = avocadoOnlyHub ? [] : posts;
  if (list.length === 0 && !hub) return null;
  return (
    <section className="related" aria-labelledby="related-heading">
      <h2 id="related-heading">Keep reading</h2>
      <ul className="related__list">
        {hub ? (
          <li>
            <span className="related__cluster">Hub</span>
            <Link href={hub.href}>{hub.label}</Link>
          </li>
        ) : null}
        {list.map((post) => (
          <li key={post.slug}>
            <span className="related__cluster">
              {post.section === "method" ? "Method" : post.section === "guide" ? "Guide" : "Species"}
            </span>
            <Link href={`/${post.slug}`}>{post.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
