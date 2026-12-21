---
name: verify-propagatehowto
description: "Verify propagatehowto.com (Next.js 16 content site on Vercel) by driving headless Chrome against a PR's Vercel preview, with production as a read-only baseline. Use for /verify-propagatehowto, before calling a TommyBez/propagatehowto PR done, and for QA go/no-go."
disable-model-invocation: true
---

# Verify propagatehowto

The site is public and has no auth, database, or API. Users read MDX guides (`content/posts/*.mdx`, rendered by `src/app/[slug]/page.tsx`), browse `/plant-propagation`, open `/about`, and use two calculators under `/tools/`. SEO output (title, description, canonical, JSON-LD, sitemap, robots, RSS, llms.txt, OG images, and Markdown twins at `/<slug>.md`) counts as a feature.

Verify on the PR's Vercel preview. Production (`https://www.propagatehowto.com`) is a read-only baseline. The agent that wrote a change does not verify it, and a green build is not proof.

Do not run the app locally. `next build` is broken here: IBM Plex is fetched from Google Fonts at module init in `src/lib/og-satori.tsx` (and via `next/font` in `src/app/layout.tsx`), and `[slug]/opengraph-image.ts` plus `[slug]/page.tsx` both export `generateStaticParams` (`twitter-image.ts` re-exports the OG one). Vercel production and PR previews still build. The check surface is a Vercel URL, never localhost.

All commands go through one CLI. Commands print JSON on stdout; `--help` (and a missing command) print usage text, not JSON. `node .cursor/skills/verify-propagatehowto/control-propagatehowto.mjs --help`. Below, `C` means that path.

## Launch

Vercel builds every PR, so nothing runs locally.

```bash
node $C setup                 # playwright-core into /tmp/pv-harness, uses system Chrome on Linux or macOS ($CHROME to override)
node $C preview-url <pr>      # {"ok": true, "url", "sha", "branch", "source"} or {"ok": false, "error", "fix"}
```

`preview-url` always prints JSON, also when `gh` fails. It tries three sources in order and reports which one it used in `source`:

1. `deployments-api`: the GitHub deployments API for the head sha. Cloud agents' integration tokens can get `403 Resource not accessible by integration` here. The error is recorded in `notes` and the CLI moves on.
2. `vercel-comment`: the preview URL in the Vercel bot's comment on the PR, if `/robots.txt` answers HEAD 200 as `text/plain`.
3. `branch-alias`: `https://propagatehowto-git-<branch>-tommasos-projects-bb9d6551.vercel.app`, with the same `/robots.txt` check. Vercel caps the host label at 63 characters, so only branch slugs of 17 characters or fewer appear in full (`fix/md-direct-404`). For longer branches it keeps the first 10 characters of the slug (trailing dashes dropped) and adds the first 6 hex characters of `sha256("git-" + branch + "propagatehowto")`. For example, `cursor/soil-propagation-seotitle-61a0` becomes `propagatehowto-git-cursor-soi-03da1a-…`. The CLI computes both forms.

Sources 2 and 3 are branch aliases. While a build runs, an alias can answer 200 with a "Deployment is building" HTML page on every path; the `/robots.txt` check rejects that page. Aliases follow the latest push on the branch, so check that the Vercel check on the head sha is green (`gh pr checks <pr>`) before trusting them. If every source fails, `fix` says whether it is a permissions problem (give the token deployments:read, or pass a preview URL from the Vercel dashboard straight to `doctor`/`compare`) or a build still running (`gh pr checks <pr> --watch`).

When there is no PR, or `preview-url` cannot yield a URL that `doctor` accepts, drive production `https://www.propagatehowto.com`. The `git-main` alias (`https://propagatehowto-git-main-tommasos-projects-bb9d6551.vercel.app`) answers HEAD 200 but fails `doctor`: it is a production deployment (full sitemap) on a `*.vercel.app` host, which `doctor` treats as a preview that must have an empty sitemap. Unique production deployment URLs fail the same way. Do not pass those to `doctor`. Use www for production and a PR preview deployment for previews.

Ready means `preview-url` returns a URL and `doctor` passes, or you are on production www and `doctor` passes. Previews were public on 21 Dec 2026. If one returns 401, report BLOCKED and do not try to bypass protection.

## Doctor

`node $C doctor <base>` is read-only and needs `setup` first, because Chrome parses the sitemap. It checks that `/`, `/sitemap.xml` and `/robots.txt` return 200, that the sitemap is well-formed XML with a sitemap `urlset` root (a building deployment serves HTML there; `sitemapError` says what is wrong), has `<loc>` entries on production and is empty on a preview, and that an `x-vercel-id` header is present. If it fails, stop and report.

## Drive

- `snapshot <base> <path>`: status, title, description, canonical, og/twitter title, og/twitter image URL, H1, H2, JSON-LD types, internal link count, `images` (`src` and alt of every `<img>`, in page order; a relative `/_next/image` URL is reduced to its `url=` file, any other `src` keeps its origin and query), console errors, and sha256 hashes of the `<main>` text, of all link targets, and of the JSON-LD (text saved to `body.txt`, JSON-LD to `jsonld.txt`).
- `screenshot <base> <path>`: full-page PNG.
- `type <base> <path> 'selector=value' ...`: fills inputs in order (a value of `!click` clicks that selector), waits for the page to settle, returns the `[aria-live]` text and before/after screenshots.
- `click <base> <path> <selector>`: same, for a click.
- `compare <preview> <path>`: snapshots preview and production and lists the fields that differ, including status, console errors, `images`, body text hash, link hash, JSON-LD hash, and og/twitter image URLs. Host is stripped from canonical and from the og/twitter image URLs. If only `jsonLdSha256` differs, diff `preview/jsonld.txt` against `prod/jsonld.txt`. New bytes at an unchanged image `src` do not show up; use `screenshot` for that.

Previews are noindex by design (`src/lib/site.ts`, `src/app/sitemap.ts`): every page carries `noindex, follow` and the sitemap is empty. `compare` leaves `robots` out of the diff and reports `previewRobotsOk` instead.

Selectors come from this repo: `input[name=ppfd]`, `input[name=hours]`, `input[name=days]`, `input[name=water-look]`, `input[name=leaves-in-water]`, `input[name=mushy-stem]`.

The feature map is in `references/features/README.md`. Drive every feature the diff touches.

## Evidence

Evidence is screenshots and `snapshot.json` from the preview, the `compare` output against production, and, for calculators, the inputs and the resulting `[aria-live]` text. Show what changed. For a change scoped to one slug, also run `compare` on an untouched slug and show `"same": true`, unless that page's Keep reading lists the edited title. Evidence goes in `/tmp/pv-evidence/` (`--out DIR` to pick a folder) and is never committed. The verdict is go, no-go, or inconclusive. A check you could not run makes the verdict inconclusive.

This skill does not ping IndexNow or touch GSC or FREEZE.md. Those stay in the Nicchie workspace. meta-lint lives in this repo (`scripts/meta-lint.py`). This skill does not run it.

## Cleanup

No servers are started. `node $C cleanup` removes `/tmp/pv-harness` (`--dry-run` shows what it would do). Evidence in `/tmp/pv-evidence/` is kept.

The repo has no Playwright tests, so there is no smoke-test suite. Keep this skill current with `/maintain-verification-skill`.
