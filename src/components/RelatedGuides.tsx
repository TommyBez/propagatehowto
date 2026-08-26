import Link from "next/link";
import type { Post } from "@/lib/posts";

export function RelatedGuides({
  posts,
  hub,
}: {
  posts: Post[];
  hub?: { href: string; label: string };
}) {
  if (posts.length === 0 && !hub) return null;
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
        {posts.map((post) => (
          <li key={post.slug}>
            <span className="related__cluster">Guide</span>
            <Link href={`/guides/${post.slug}`}>{post.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
