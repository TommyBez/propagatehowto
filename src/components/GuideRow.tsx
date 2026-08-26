import Link from "next/link";
import type { Post } from "@/lib/posts";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${iso}T12:00:00Z`));
}

export function GuideRow({ post }: { post: Post }) {
  return (
    <article className="guide-row">
      <div className="guide-row__meta">
        <span className="guide-row__cluster">
          {post.section === "method" ? "Method" : post.section === "seed" ? "Seed" : "Species"}
        </span>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span>{post.readingMinutes} min</span>
      </div>
      <h3 className="guide-row__title">
        <Link href={`/${post.slug}`}>{post.title}</Link>
      </h3>
      <p className="guide-row__desc">{post.description}</p>
    </article>
  );
}
