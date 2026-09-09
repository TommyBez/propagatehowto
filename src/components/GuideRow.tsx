import Image from "next/image";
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
      <Link href={`/${post.slug}`} className="guide-row__media" tabIndex={-1} aria-hidden="true">
        <Image
          src={post.image}
          alt=""
          width={320}
          height={220}
          sizes="(max-width: 640px) 40vw, 160px"
        />
      </Link>
      <div className="guide-row__body">
        <div className="guide-row__meta">
          <span className="guide-row__cluster">
            {post.section === "method"
              ? "Method"
              : post.section === "seed"
                ? "Seed"
                : post.section === "guide"
                  ? "Guide"
                  : "Species"}
          </span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span>{post.readingMinutes} min</span>
        </div>
        <h3 className="guide-row__title">
          <Link href={`/${post.slug}`}>{post.title}</Link>
        </h3>
        <p className="guide-row__desc">{post.description}</p>
      </div>
    </article>
  );
}
