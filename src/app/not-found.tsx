import Link from "next/link";
import { urlMap } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="shell not-found">
      <h1>Page not found</h1>
      <p>We do not have a guide at this address. Browse the guides, or go back to the homepage.</p>
      <div className="hero-actions">
        <Link href={urlMap.hub.path} className="btn btn--primary">
          Browse guides
        </Link>
        <Link href="/" className="btn btn--ghost">
          Home
        </Link>
      </div>
    </div>
  );
}
