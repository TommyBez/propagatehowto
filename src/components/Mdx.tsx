import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import type { ComponentPropsWithoutRef } from "react";

function A(props: ComponentPropsWithoutRef<"a">) {
  const href = props.href ?? "";
  if (href.startsWith("/")) {
    return <Link href={href}>{props.children}</Link>;
  }
  return <a {...props} rel={href.startsWith("http") ? "noopener noreferrer" : props.rel} />;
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

const components = {
  a: A,
  Callout,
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
