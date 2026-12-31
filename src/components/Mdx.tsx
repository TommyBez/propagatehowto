import Image from "next/image";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import type { ComponentPropsWithoutRef } from "react";
import { CopySnippet } from "@/components/CopySnippet";
import rehypeUnwrapBlockParagraphs from "@/lib/rehype-unwrap-block-paragraphs";

function A(props: ComponentPropsWithoutRef<"a">) {
  const href = props.href ?? "";
  // Files, not routes: next/link would prefetch them.
  if (href.startsWith("/downloads/")) {
    return (
      <a href={href} download>
        {props.children}
      </a>
    );
  }
  if (href.startsWith("/")) {
    return <Link href={href}>{props.children}</Link>;
  }
  return <a {...props} rel={href.startsWith("http") ? "noopener noreferrer" : props.rel} />;
}

function Img({ src, alt, width, height, className }: ComponentPropsWithoutRef<"img">) {
  if (!src || typeof src !== "string") return null;
  const parsedWidth = width != null && width !== "" ? Number(width) : NaN;
  const parsedHeight = height != null && height !== "" ? Number(height) : NaN;
  const w = Number.isFinite(parsedWidth) ? parsedWidth : 1600;
  const h = Number.isFinite(parsedHeight) ? parsedHeight : 1000;
  return (
    <Image
      src={src}
      alt={alt ?? ""}
      width={w}
      height={h}
      sizes="(max-width: 800px) 100vw, 720px"
      className={className}
    />
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return <aside className="callout">{children}</aside>;
}

function SourceFact({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="source-fact">
      <p className="source-fact__label">{label ?? "University extension source"}</p>
      <div>{children}</div>
    </aside>
  );
}

/** Closed by default and native, so it needs no JavaScript to open. */
function EmbedDisclosure({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <details className="embed-disclosure">
      <summary>
        <span>
          Embed or credit this diagram
          <span className="sr-only">: {name}</span>
        </span>
      </summary>
      <div className="embed-disclosure__body">{children}</div>
    </details>
  );
}

function Paa({ children }: { children: React.ReactNode }) {
  return (
    <section className="paa" aria-label="People also ask">
      {children}
    </section>
  );
}

function StatGrid({ children }: { children: React.ReactNode }) {
  return <dl className="stat-grid">{children}</dl>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <dt className="stat__value">{value}</dt>
      <dd className="stat__label">{label}</dd>
    </div>
  );
}

function Table(props: ComponentPropsWithoutRef<"table">) {
  return (
    <div className="prose-table-wrap">
      <table {...props} />
    </div>
  );
}

const components = {
  a: A,
  img: Img,
  /** For `<Img>` written as JSX: MDX only maps markdown images to `img`. */
  Img,
  table: Table,
  Callout,
  CopySnippet,
  EmbedDisclosure,
  SourceFact,
  Paa,
  StatGrid,
  Stat,
};

export function Mdx({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={components}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [
            rehypeUnwrapBlockParagraphs,
            rehypeSlug,
            [
              rehypeAutolinkHeadings,
              {
                behavior: "wrap",
                properties: { className: ["heading-anchor"] },
              },
            ],
          ],
        },
      }}
    />
  );
}
