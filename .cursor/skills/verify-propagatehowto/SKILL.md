---
name: verify-propagatehowto
description: "Verify propagatehowto.com (Next.js 16 content site on Vercel) by driving headless Chrome against a PR's Vercel preview, with production as a read-only baseline. Use for /verify-propagatehowto, before calling a TommyBez/propagatehowto PR done, and for QA go/no-go."
disable-model-invocation: true
---

# Verify propagatehowto

The site is public and has no auth, database, or API. Users read MDX guides (`content/posts/*.mdx`, rendered by `src/app/[slug]/page.tsx`), browse `/plant-propagation`, and use two calculators under `/tools/`. SEO output (title, description, canonical, JSON-LD, sitemap, robots) counts as a feature.

Verify on the PR's Vercel preview. Production (`https://www.propagatehowto.com`) is a read-only baseline. The agent that wrote a change does not verify it, and a green build is not proof.

All commands go through one CLI that prints JSON: `node .cursor/skills/verify-propagatehowto/control-propagatehowto.mjs --help`. Below, `C` means that path.

## Launch

Vercel builds every PR, so nothing runs locally.

```bash
node $C setup                 # playwright-core into /tmp/pv-harness, uses system Chrome ($CHROME to override)
node $C preview-url <pr>      # {"url": ..., "sha": ...}; errors with a wait command if the build is not done
```

Ready means `preview-url` returns a URL and `doctor` passes. Previews were public on 13 Oct 2026. If one returns 401, report BLOCKED and do not try to bypass protection.

## Doctor

`node $C doctor <base>` is read-only. It checks that `/`, `/sitemap.xml` and `/robots.txt` return 200, that the sitemap has `<loc>` entries on production and is empty on a preview, and that an `x-vercel-id` header is present. If it fails, stop and report.

## Drive

- `snapshot <base> <path>`: status, title, description, canonical, og/twitter title, H1, H2, JSON-LD types, internal link count, console errors, and sha256 hashes of the `<main>` text and of all link targets (text saved to `body.txt`).
- `screenshot <base> <path>`: full-page PNG.
- `type <base> <path> 'selector=value' ...`: fills inputs in order (a value of `!click` clicks that selector), waits for the page to settle, returns the `[aria-live]` text and before/after screenshots.
- `click <base> <path> <selector>`: same, for a click.
- `compare <preview> <path>`: snapshots preview and production and lists the fields that differ, including status, console errors, body text hash and link hash.

Previews are noindex by design (`src/lib/site.ts`, `src/app/sitemap.ts`): every page carries `noindex, follow` and the sitemap is empty. `compare` leaves `robots` out of the diff and reports `previewRobotsOk` instead.

Selectors come from this repo: `input[name=ppfd]`, `input[name=hours]`, `input[name=days]`, `input[name=water-look]`, `input[name=leaves-in-water]`, `input[name=mushy-stem]`.

The feature map is in `references/features/README.md`. Drive every feature the diff touches.

## Evidence

Evidence is screenshots and `snapshot.json` from the preview, the `compare` output against production, and, for calculators, the inputs and the resulting `[aria-live]` text. Show what changed. For a change scoped to one slug, also run `compare` on an untouched slug and show `"same": true`. Evidence goes in `/tmp/pv-evidence/` (`--out DIR` to pick a folder) and is never committed. The verdict is go, no-go, or inconclusive. A check you could not run makes the verdict inconclusive.

This skill does not ping IndexNow or touch GSC, FREEZE.md, or meta-lint. Those stay in the Nicchie workspace.

## Cleanup

No servers are started. `node $C cleanup` removes `/tmp/pv-harness` (`--dry-run` shows what it would do). Evidence in `/tmp/pv-evidence/` is kept.

The repo has no Playwright tests, so there is no smoke-test suite. Keep this skill current with `/maintain-verification-skill`.
