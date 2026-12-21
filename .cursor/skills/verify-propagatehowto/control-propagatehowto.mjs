#!/usr/bin/env node
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createHash } from "node:crypto";

const sha = (t) => createHash("sha256").update(t).digest("hex");

const HELP = `control-propagatehowto: drive propagatehowto.com (preview or production) in headless Chrome. All output is JSON on stdout.

Usage: node control-propagatehowto.mjs <command> [args] [--dry-run] [--help]

Commands:
  setup                         install playwright-core into /tmp/pv-harness (outside the repo)
  preview-url <pr>              Vercel preview URL + head sha for a PR (needs gh). Order: deployments API, Vercel bot comment, git-<branch> alias (both checked with HEAD /robots.txt, so a "Deployment is building" page is rejected)
  doctor <base>                 read-only (needs setup): / sitemap.xml robots.txt 200, x-vercel-id header; sitemap parses as XML with a <urlset> root, has <loc> on production, is empty on previews (by design)
  snapshot <base> <path>        status, title, description, canonical, og/twitter title, og/twitter image URL, H1, H2, JSON-LD types, link count, img src + alt, console errors, sha256 of <main> text, of link targets and of JSON-LD (text saved to body.txt, JSON-LD to jsonld.txt)
  screenshot <base> <path>      full-page PNG into the evidence dir
  type <base> <path> <sel=val>...  fill inputs in order (e.g. 'input[name=ppfd]=200'; value !click clicks), wait-settle, return [aria-live] text + screenshot
  click <base> <path> <selector>   click, wait-settle, return [aria-live] text + screenshot
  compare <preview> <path>      snapshot on preview and production, JSON diff (host stripped from canonical and og/twitter image URLs; robots excluded and checked as noindex on the preview)
  cleanup                       remove /tmp/pv-harness (evidence in /tmp/pv-evidence is kept)

Options:
  --out DIR     evidence dir (default /tmp/pv-evidence/<timestamp>)
  --dry-run     print what would run, touch nothing (cleanup and setup honour it)

Examples:
  node control-propagatehowto.mjs doctor https://www.propagatehowto.com
  node control-propagatehowto.mjs type https://www.propagatehowto.com /tools/propagation-light-dli 'input[name=ppfd]=200' 'input[name=hours]=16'
  node control-propagatehowto.mjs compare "$(node control-propagatehowto.mjs preview-url 177 | jq -r .url)" /water-propagation
`;

const HARNESS = "/tmp/pv-harness";
const PROD = "https://www.propagatehowto.com";
const argv = process.argv.slice(2);
const dryRun = argv.includes("--dry-run");
const outIdx = argv.indexOf("--out");
const outDir = outIdx >= 0 ? argv[outIdx + 1] : `/tmp/pv-evidence/${Date.now()}`;
const args = argv.filter((a, i) => !a.startsWith("--") && !(outIdx >= 0 && i === outIdx + 1));
const [cmd, ...rest] = args;

const print = (o) => console.log(JSON.stringify(o, null, 2));
const fail = (error, fix) => {
  print({ ok: false, error, fix });
  process.exit(1);
};
const join = (base, p = "/") => base.replace(/\/$/, "") + p;

function chrome() {
  const exe = process.env.CHROME || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(fs.existsSync);
  if (!exe) fail("no Chrome found", "set CHROME=/path/to/chrome or install google-chrome");
  return exe;
}

async function withBrowser(fn) {
  if (!fs.existsSync(`${HARNESS}/node_modules/playwright-core`)) fail("harness not installed", "run: node control-propagatehowto.mjs setup");
  const { chromium } = createRequire(`${HARNESS}/`)("playwright-core");
  const browser = await chromium.launch({ executablePath: chrome(), headless: true });
  try {
    return await fn(await browser.newPage({ viewport: { width: 1280, height: 900 } }));
  } finally {
    await browser.close();
  }
}

const withPage = (base, p, fn) =>
  withBrowser(async (page) => {
    const consoleErrors = [];
    page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
    const res = await page.goto(join(base, p), { waitUntil: "networkidle" });
    return fn(page, res, consoleErrors);
  });

// Node has no XML parser; Chrome's DOMParser rejects malformed XML and ignores tags inside comments.
const parseSitemap = (xml) =>
  withBrowser((page) =>
    page.evaluate((text) => {
      const NS = "http://www.sitemaps.org/schemas/sitemap/0.9";
      const doc = new DOMParser().parseFromString(text, "application/xml");
      const root = doc.documentElement;
      if (doc.querySelector("parsererror")) return { error: "not well-formed XML", locs: 0 };
      if (root.localName !== "urlset" || root.namespaceURI !== NS) return { error: `root is <${root.nodeName}>, expected <urlset xmlns="${NS}">`, locs: 0 };
      const urls = [...root.children];
      const stray = urls.find((c) => c.localName !== "url" || c.namespaceURI !== NS);
      if (stray) return { error: `<${stray.nodeName}> directly under <urlset>, expected only <url>`, locs: 0 };
      const hasOneLoc = (u) => {
        const all = [...u.children].filter((c) => c.localName === "loc");
        return all.length === 1 && all[0].namespaceURI === NS && all[0].textContent.trim() !== "";
      };
      if (!urls.every(hasOneLoc)) return { error: "a <url> does not have exactly one <loc>, or it is empty", locs: 0 };
      return { error: null, locs: urls.length };
    }, xml),
  );

const readMeta = (page) =>
  page.evaluate(() => {
    const attr = (s, a = "content") => document.querySelector(s)?.getAttribute(a) ?? null;
    const texts = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent.trim());
    const ldScripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
    // Relative /_next/image?url=<file>&dpl=<deployment> becomes <file>, so deployments compare equal. Any other src keeps
    // its query. A src that names a host (https://host/... or //host/...) is reported as written, whichever page it is on,
    // and so is a missing or unparsable one.
    const PROBE = "https://relative.invalid";
    const imageSrc = (img) => {
      const raw = img.getAttribute("src");
      if (!raw || URL.canParse(raw) || !URL.canParse(raw, PROBE) || new URL(raw, PROBE).origin !== PROBE) return raw;
      const u = new URL(raw, location.href);
      const optimized = u.pathname === "/_next/image" ? u.searchParams.get("url") : null;
      return optimized ?? u.pathname + u.search + u.hash;
    };
    const types = ldScripts.flatMap((s) => {
      try {
        const j = JSON.parse(s.textContent);
        return (j["@graph"] || [j]).map((x) => x["@type"]);
      } catch {
        return ["PARSE_ERROR"];
      }
    });
    const mainTextIncludingDetails = () => {
      const root = document.querySelector("main") || document.body;
      for (const d of root.querySelectorAll("details")) d.open = true;
      return root.innerText;
    };
    return {
      title: document.title,
      description: attr('meta[name="description"]'),
      canonical: attr('link[rel="canonical"]', "href"),
      robots: attr('meta[name="robots"]'),
      ogTitle: attr('meta[property="og:title"]'),
      twitterTitle: attr('meta[name="twitter:title"]'),
      ogImage: attr('meta[property="og:image"]'),
      twitterImage: attr('meta[name="twitter:image"]'),
      h1: texts("h1"),
      h2: texts("h2"),
      jsonLdTypes: types,
      internalLinks: document.querySelectorAll('a[href^="/"]').length,
      images: [...document.querySelectorAll("img")].map((i) => ({ src: imageSrc(i), alt: i.getAttribute("alt") })),
      jsonLd: ldScripts.map((s) => s.textContent).join("\n"),
      linkTargets: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
      bodyText: mainTextIncludingDetails(),
    };
  });

async function snapshot(base, p, dir) {
  return withPage(base, p, async (page, res, consoleErrors) => {
    const { bodyText, linkTargets, jsonLd, ...head } = await readMeta(page);
    const meta = { url: page.url(), status: res?.status(), ...head, consoleErrors, bodySha256: sha(bodyText), linksSha256: sha(linkTargets.join("\n")), jsonLdSha256: sha(jsonLd) };
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/snapshot.json`, JSON.stringify(meta, null, 2));
    fs.writeFileSync(`${dir}/body.txt`, bodyText);
    fs.writeFileSync(`${dir}/jsonld.txt`, jsonLd);
    return { ...meta, evidence: `${dir}/snapshot.json` };
  });
}

async function act(base, p, action) {
  return withPage(base, p, async (page) => {
    fs.mkdirSync(outDir, { recursive: true });
    await page.screenshot({ path: `${outDir}/before.png`, fullPage: true });
    await action(page);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${outDir}/after.png`, fullPage: true });
    const live = page.locator("[aria-live]");
    const result = (await live.count()) ? (await live.first().textContent()).trim() : null;
    return { ok: true, url: page.url(), result, evidence: [`${outDir}/before.png`, `${outDir}/after.png`] };
  });
}

const commands = {
  async setup() {
    if (dryRun) return { ok: true, dryRun: true, would: `npm i playwright-core@1 in ${HARNESS}` };
    fs.mkdirSync(HARNESS, { recursive: true });
    if (!fs.existsSync(`${HARNESS}/node_modules/playwright-core`)) {
      execFileSync("npm", ["init", "-y"], { cwd: HARNESS, stdio: "ignore" });
      execFileSync("npm", ["i", "--silent", "playwright-core@1"], { cwd: HARNESS, stdio: "ignore" });
    }
    return { ok: true, harness: HARNESS, chrome: chrome() };
  },
  async "preview-url"(pr) {
    if (!pr) fail("missing PR number", "usage: preview-url <pr>");
    const repo = "TommyBez/propagatehowto";
    const gh = (...a) => {
      try {
        return { out: execFileSync("gh", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim() };
      } catch (e) {
        return { err: `${e.stderr || ""}${e.message}`.trim() };
      }
    };
    const denied = (err) => /403|Resource not accessible by integration/i.test(err || "");
    const view = gh("pr", "view", pr, "-R", repo, "--json", "headRefOid,headRefName", "-q", '.headRefOid + " " + .headRefName');
    if (view.err) fail(`gh pr view failed: ${view.err}`, denied(view.err) ? "the gh token cannot read this repo's PRs; use a token with pull-requests:read" : "check gh auth status and the PR number");
    const [sha, branch] = view.out.split(" ");
    const notes = [];

    const deps = gh("api", `repos/${repo}/deployments?sha=${sha}&environment=Preview`, "-q", ".[0].id");
    if (deps.err) notes.push(denied(deps.err) ? "deployments API returned 403 Resource not accessible by integration (token lacks deployments:read)" : `deployments API failed: ${deps.err}`);
    else if (deps.out) {
      const st = gh("api", `repos/${repo}/deployments/${deps.out}/statuses`, "-q", '[.[]|select(.state=="success")][0].environment_url');
      if (st.err) notes.push(denied(st.err) ? "deployment statuses API returned 403 Resource not accessible by integration" : `deployment statuses API failed: ${st.err}`);
      else if (st.out) return { ok: true, pr, sha, branch, url: st.out, source: "deployments-api" };
      else notes.push(`deployment for ${sha} has no successful status yet`);
    } else notes.push(`no preview deployment for ${sha} yet`);

    // While a build runs, Vercel answers 200 text/html ("Deployment is building") on every path of the alias, so check a non-HTML route.
    let building = false;
    const head = async (u) => {
      try {
        const res = await fetch(join(u, "/robots.txt"), { method: "HEAD" });
        const type = res.headers.get("content-type") || "";
        if (res.status === 200 && type.startsWith("text/html")) building = true;
        return res.status === 200 && type.startsWith("text/plain");
      } catch {
        return false;
      }
    };
    const comments = gh("pr", "view", pr, "-R", repo, "--json", "comments", "-q", '.comments[]|select(.author.login=="vercel")|.body');
    const fromComment = comments.out?.match(/https:\/\/propagatehowto-[a-z0-9-]+\.vercel\.app/)?.[0];
    if (comments.err) notes.push(`reading the Vercel bot comment failed: ${comments.err}`);
    if (fromComment && (await head(fromComment))) return { ok: true, pr, sha, branch, url: fromComment, source: "vercel-comment", notes, caveat: "branch alias: confirm it serves the head sha before trusting it" };
    // Vercel caps the host label at 63 chars. Longer branch aliases keep a cut slug plus
    // sha256("git-" + branch + project)[:6], e.g. cursor/soil-propagation-seotitle-61a0 -> git-cursor-soi-03da1a.
    const slug = branch.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const [pre, scope] = ["propagatehowto-git-", "-tommasos-projects-bb9d6551"];
    let host = `${pre}${slug}${scope}`;
    if (host.length > 63) {
      const hash = createHash("sha256").update(`git-${branch}propagatehowto`).digest("hex").slice(0, 6);
      host = `${pre}${slug.slice(0, 63 - pre.length - scope.length - 7).replace(/-+$/, "")}-${hash}${scope}`;
    }
    const alias = `https://${host}.vercel.app`;
    if (await head(alias)) return { ok: true, pr, sha, branch, url: alias, source: "branch-alias", notes, caveat: "branch alias: confirm it serves the head sha before trusting it" };
    notes.push(`branch alias ${alias} did not serve /robots.txt as text/plain (missing, or still building)`);

    const perm = !building && notes.some((n) => n.includes("403"));
    fail(notes.join("; "), perm
      ? "permissions error, not a pending build: give the gh token deployments:read, or pass a preview URL from the Vercel dashboard directly to doctor/compare"
      : `the build may still be running: gh pr checks ${pr} -R ${repo} --watch, then retry`);
  },
  async doctor(base) {
    if (!base) fail("missing base url", "usage: doctor <base>");
    const [home, sitemap, robots] = await Promise.all(["/", "/sitemap.xml", "/robots.txt"].map((p) => fetch(join(base, p))));
    const checks = { "/": home.status, "/sitemap.xml": sitemap.status, "/robots.txt": robots.status };
    const { error: sitemapError, locs } = await parseSitemap(await sitemap.text());
    const sitemapIsHtml = (sitemap.headers.get("content-type") || "").startsWith("text/html");
    const vercel = home.headers.has("x-vercel-id");
    const preview = !new URL(base).hostname.endsWith("propagatehowto.com");
    const sitemapOk = !sitemapError && (preview ? locs === 0 : locs > 0);
    const ok = Object.values(checks).every((c) => c === 200) && sitemapOk && vercel;
    const fix = () => {
      if (sitemap.status !== 200 || !sitemapError) return "a 401 means preview protection is on: report BLOCKED, do not bypass";
      if (sitemapIsHtml) return "sitemap.xml is HTML: the deployment is probably still building; wait for the Vercel check, then retry";
      return "sitemap.xml is not a valid sitemap: stop and report";
    };
    return { ok, base, preview, checks, sitemapError, sitemapLocs: locs, sitemapOk, vercel, fix: ok ? undefined : fix() };
  },
  async snapshot(base, p) {
    if (!base || !p) fail("missing args", "usage: snapshot <base> <path>");
    return { ok: true, ...(await snapshot(base, p, outDir)) };
  },
  async screenshot(base, p) {
    if (!base || !p) fail("missing args", "usage: screenshot <base> <path>");
    return withPage(base, p, async (page, res) => {
      fs.mkdirSync(outDir, { recursive: true });
      await page.screenshot({ path: `${outDir}/page.png`, fullPage: true });
      return { ok: true, status: res?.status(), evidence: `${outDir}/page.png` };
    });
  },
  async type(base, p, ...pairs) {
    if (!pairs.length) fail("nothing to type", "usage: type <base> <path> 'selector=value' ...");
    return act(base, p, async (page) => {
      for (const pair of pairs) {
        const i = pair.lastIndexOf("=");
        const [sel, val] = [pair.slice(0, i), pair.slice(i + 1)];
        if (val === "!click") await page.click(sel);
        else await page.fill(sel, val);
      }
    });
  },
  async click(base, p, selector) {
    if (!selector) fail("missing selector", "usage: click <base> <path> <selector>");
    return act(base, p, (page) => page.click(selector));
  },
  async compare(preview, p) {
    if (!preview || !p) fail("missing args", "usage: compare <preview> <path>");
    const stripHost = (u) => u?.replace(/^https:\/\/[^/]+/, "");
    const norm = ({ url, evidence, robots, ...m }) => ({
      ...m,
      canonical: stripHost(m.canonical),
      ogImage: stripHost(m.ogImage),
      twitterImage: stripHost(m.twitterImage),
    });
    const a = norm(await snapshot(preview, p, `${outDir}/preview`));
    const b = norm(await snapshot(PROD, p, `${outDir}/prod`));
    const diff = Object.keys({ ...a, ...b })
      .filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]))
      .map((k) => ({ field: k, preview: a[k], prod: b[k] }));
    const robots = JSON.parse(fs.readFileSync(`${outDir}/preview/snapshot.json`, "utf8")).robots;
    return { ok: true, path: p, same: diff.length === 0, diff, previewRobots: robots, previewRobotsOk: robots === "noindex, follow", evidence: outDir };
  },
  async cleanup() {
    if (dryRun) return { ok: true, dryRun: true, would: `rm -rf ${HARNESS}`, keeps: "/tmp/pv-evidence" };
    fs.rmSync(HARNESS, { recursive: true, force: true });
    return { ok: true, removed: HARNESS, kept: "/tmp/pv-evidence" };
  },
};

if (!cmd || argv.includes("--help") || !commands[cmd]) {
  if (cmd && !commands[cmd] && !argv.includes("--help")) fail(`unknown command: ${cmd}`, "run with --help");
  console.log(HELP);
  process.exit(0);
}
if (dryRun && !["setup", "cleanup"].includes(cmd)) {
  print({ ok: true, dryRun: true, command: cmd, args: rest, note: "read-only command; nothing to skip" });
  process.exit(0);
}
print(await commands[cmd](...rest));
