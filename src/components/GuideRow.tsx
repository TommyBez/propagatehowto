import Link from "next/link";
import type { Post } from "@/lib/posts";
import { clusters } from "@/lib/site";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

export function GuideRow({ post }: { post: Post }) {
  const cluster = clusters.find((c) => c.slug === post.cluster);
  return (
    <article className="guide-row">
      <div className="guide-row__meta">
        <span className="guide-row__cluster">{cluster?.label ?? post.cluster}</span>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span>{post.readingMinutes} min</span>
      </div>
      <h3 className="guide-row__title">
        <Link href={`/guides/${post.slug}`}>{post.title}</Link>
      </h3>
      <p className="guide-row__desc">{post.description}</p>
    </article>
  );
}
