import type { NextConfig } from "next";

/**
 * Permanent redirects from the old /guides/* map to the Search Counsel URL map.
 * Forbidden legacy intents collapse onto the absorbing page (never recreated).
 */
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Belt-and-suspenders for the known production vercel.app host.
        source: "/:path*",
        has: [{ type: "host", value: "propagatehowto.vercel.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        // Markdown twins are never indexable, including on the canonical host.
        source: "/:slug.md",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/md/:slug",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async rewrites() {
    return {
      // beforeFiles so /:slug.md is not swallowed by the [slug] HTML page.
      beforeFiles: [
        {
          source: "/:slug.md",
          destination: "/md/:slug",
        },
      ],
    };
  },
  async redirects() {
    return [
      {
        source: "/tools/propagation-method-calculator",
        destination: "/tools/propagation-method-finder",
        // A plain 301; `permanent: true` would send 308.
        statusCode: 301,
      },
      // Exact /guides (incl. ?cluster=) is handled in src/proxy.ts so the query is stripped.
      { source: "/guides/water", destination: "/water-propagation", permanent: true },
      { source: "/guides/soil", destination: "/plant-propagation", permanent: true },
      { source: "/guides/leaves", destination: "/plant-propagation", permanent: true },
      { source: "/guides/division", destination: "/plant-propagation", permanent: true },
      { source: "/guides/air-layering", destination: "/air-layering", permanent: true },
      { source: "/guides/species", destination: "/plant-propagation", permanent: true },
      {
        source: "/guides/how-to-propagate-pothos-in-water",
        destination: "/how-to-propagate-pothos",
        permanent: true,
      },
      {
        source: "/how-to-propagate-pothos-in-water",
        destination: "/how-to-propagate-pothos",
        permanent: true,
      },
      {
        source: "/guides/how-to-propagate-snake-plant",
        destination: "/how-to-propagate-snake-plant",
        permanent: true,
      },
      {
        source: "/guides/how-to-propagate-monstera-from-node",
        destination: "/how-to-propagate-monstera",
        permanent: true,
      },
      {
        source: "/how-to-propagate-monstera-from-node",
        destination: "/how-to-propagate-monstera",
        permanent: true,
      },
      {
        source: "/guides/how-to-propagate-spider-plant-pups",
        destination: "/how-to-propagate-spider-plant",
        permanent: true,
      },
      {
        source: "/how-to-propagate-spider-plant-pups",
        destination: "/how-to-propagate-spider-plant",
        permanent: true,
      },
      {
        source: "/guides/how-to-propagate-succulents-from-leaves",
        destination: "/how-to-propagate-succulents",
        permanent: true,
      },
      {
        source: "/how-to-propagate-succulents-from-leaves",
        destination: "/how-to-propagate-succulents",
        permanent: true,
      },
      {
        source: "/propagate-succulents-from-leaves",
        destination: "/how-to-propagate-succulents",
        permanent: true,
      },
      {
        source: "/guides/how-to-propagate-zz-plant",
        destination: "/how-to-propagate-zz-plant",
        permanent: true,
      },
      {
        source: "/guides/how-to-propagate-fiddle-leaf-fig",
        destination: "/how-to-propagate-fiddle-leaf-fig",
        permanent: true,
      },
      {
        source: "/guides/how-to-propagate-philodendron-cuttings",
        destination: "/how-to-propagate-philodendron",
        permanent: true,
      },
      {
        source: "/how-to-propagate-philodendron-cuttings",
        destination: "/how-to-propagate-philodendron",
        permanent: true,
      },
      {
        source: "/guides/air-layering-houseplant-step-by-step",
        destination: "/air-layering",
        permanent: true,
      },
      {
        source: "/air-layering-houseplant-step-by-step",
        destination: "/air-layering",
        permanent: true,
      },
      {
        source: "/guides/water-vs-soil-propagation",
        destination: "/water-propagation",
        permanent: true,
      },
      {
        source: "/water-vs-soil-propagation",
        destination: "/water-propagation",
        permanent: true,
      },
      {
        source: "/how-to-propagate-plants",
        destination: "/plant-propagation",
        permanent: true,
      },
      {
        source: "/how-to-propagate-scindapsus",
        destination: "/how-to-propagate-satin-pothos",
        permanent: true,
      },
      {
        source: "/favicon.ico",
        destination: "/favicon.svg",
        permanent: true,
      },
      {
        // :path+ (not *) so exact /guides is handled by proxy and ?cluster= is stripped.
        source: "/guides/:path+",
        destination: "/plant-propagation",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
