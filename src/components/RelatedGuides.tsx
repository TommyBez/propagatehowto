import Link from "next/link";
import type { Post } from "@/lib/posts";
import { clusters } from "@/lib/site";

export function RelatedGuides({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="related" aria-labelledby="related-heading">
      <h2 id="related-heading">Related guides</h2>
      <ul className="related__list">
        {posts.map((post) => {
          const cluster = clusters.find((c) => c.slug === post.cluster);
          return (
            <li key={post.slug}>
              <span className="related__cluster">{cluster?.label}</span>
              <Link href={`/guides/${post.slug}`}>{post.title}</Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
