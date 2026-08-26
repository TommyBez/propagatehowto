import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell not-found">
      <h1>Page not found</h1>
      <p style={{ color: "var(--ink-soft)", maxWidth: "42ch" }}>
        That URL is not in the field guide. Try the guides index, or jump back to the homepage.
      </p>
      <div className="hero-actions" style={{ marginTop: "1.5rem" }}>
        <Link href="/guides" className="btn btn--primary">
          Browse guides
        </Link>
        <Link href="/" className="btn btn--ghost">
          Home
        </Link>
      </div>
    </div>
  );
}
