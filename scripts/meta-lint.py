#!/usr/bin/env python3
"""meta-lint v3 (v2 meta mode is the default; --body adds visible-text scan): catch internal-note / editor-voice leaks in meta descriptions.

Scans every `description:` meta string in:
  - content/posts/*.mdx      (frontmatter)
  - src/app/**/page.tsx, src/app/layout.tsx   (metadata / toolMeta / hubMeta ...)
  - src/lib/site.ts          (siteConfig + urlMap hub = #121 hub / code pages)

FAIL (exit 1):
  NOTE     note / editor words: attributed, flagged, invented, stays, stay as/a,
           kept separate, distinct from, lists it, gives no, left un-, not filled in,
           recipe(s) left, SourceFact, brief, TODO/TBD, no invented, named extension,
           with named, un-averaged, clocks, noted only, placeholder ...
           ("stays attached" is reader prose and allowed)
  PREFIX   a 'Source:'-style prefix opening the description or a sentence
           ("Iowa: ...", "NCSU: ...", "MSU: ...", "NCSU Wayne County: ...")
WARN (printed, never fails):
  LENGTH   outside --min..--max (default 70..160)
  SOURCES  two or more named sources (one source named is fine)

BODY MODE (--body, v3): scan VISIBLE text instead of meta descriptions.
  Sources scanned:
    - content/posts/*.mdx: frontmatter `h1` and `tldr` (both rendered on the page:
      H1 and the "Quick answer" box) + the MDX body. In the body, code fences, import/
      export lines, HTML comments, JSX tag names and attribute names, and link/href
      URLs are stripped. JSX attribute *values* that render as text (label, title, alt,
      question, answer, caption) are kept.
      <SourceFact> blocks ARE scanned: Mdx.tsx renders them as a visible
      <aside class="source-fact"> (label + children), so they are reader-visible text,
      not structured data. Hits there are tagged zone=sourcefact so they can be triaged
      separately (paraphrase-of-source voice is expected there; editor notes are not).
      `description`/`title`/`keywords` frontmatter is left to the default meta mode.
    - src/app/tools/**/*.tsx and the tool logic modules src/lib/dli.ts and
      src/lib/water-change.ts: JSX text nodes and string literals that look like prose
      (contain a space and a letter; import specifiers, className/href/key/id values
      and paths are skipped).
  Patterns: every v2 NOTE pattern, plus BODY-only editor-voice phrases:
      do not invent, opened sources, opened extension pages, do not print,
      pages do not, Writer (capitalised), brief, SourceFact.
    v2 patterns that are also ordinary reader prose (stays, stay a/as/an, distinct
    from, clocks, flagged, left un-, brief) are reported as WEAK; everything else as
    STRONG. PREFIX ("Iowa: ...") is reported in body mode too, but always as WEAK
    (citation-dump voice, not a hard leak).
  Body mode is REPORT-ONLY: exit 0 even with hits, unless --strict (then exit 1 on
  any STRONG hit; WEAK never fails).

Usage:
  meta-lint.py [REPO] [--exclude SUBSTR ...] [--no-default-excludes]
               [--min N] [--max N] [--json] [--quiet-warnings]
  meta-lint.py [REPO] --body [--strict] [--json] [--strong-only] [--exclude SUBSTR ...]
  Each description is keyed "path:line"; --exclude matches a substring of that key.
  Default excludes: src/app/privacy/page.tsx, src/app/affiliate/page.tsx.
Exit: 0 = no FAIL (warnings allowed), 1 = FAIL, 2 = usage error. Python 3, stdlib only.
"""
import argparse, glob, json, os, re, sys

DEFAULT_EXCLUDES = ["src/app/privacy/page.tsx", "src/app/affiliate/page.tsx"]

NOTE_PATTERNS = [
    (r"\battributed\b", re.I), (r"\bflagged\b", re.I), (r"\binvented\b", re.I),
    (r"\bstays\b(?! attached)", re.I), (r"\bstay (?:as|a|an)\b", re.I),
    (r"\bkept separate\b", re.I), (r"\bdistinct from\b", re.I), (r"\blists it\b", re.I),
    (r"\bgives no\b", re.I), (r"\bleft un-?\w*", re.I), (r"\bnot filled in\b", re.I),
    (r"\brecipes? left\b", re.I), (r"SourceFact", 0), (r"\bbrief\b", re.I),
    (r"\bTODO\b", 0), (r"\bTBD\b", 0), (r"\bnoted only\b", re.I),
    (r"\bnamed extension\b", re.I), (r"\bwith named\b", re.I), (r"\bun-?averaged\b", re.I),
    (r"\bclocks?\b", re.I), (r"\bdo not average\b", re.I), (r"\bplaceholder\b", re.I),
]
NOTE_RE = [re.compile(p, f) for p, f in NOTE_PATTERNS]

# Source names used on this site (longest forms first so they win the alternation).
SOURCES = [
    r"University of Florida IFAS", r"UF/IFAS", r"IFAS", r"NCSU", r"RHS", r"UNL", r"UMN", r"UMD",
    r"UAEX", r"UGA", r"UKY", r"SDSU", r"MSU", r"CSU", r"UVM", r"UCANR", r"Clemson HGIC", r"HGIC",
    r"Clemson", r"Texas A&M", r"Iowa State", r"Iowa", r"Wisconsin Horticulture", r"Wisconsin",
    r"Cornell", r"Missouri", r"Illinois", r"Virginia Tech", r"Purdue", r"Penn State", r"Solano",
    r"Arkansas", r"University of [A-Z][a-z]+", r"UF",
]
SRC_RE = "(?:" + "|".join(SOURCES) + ")"
SOURCE_ANY = re.compile(r"(?<![\w/])" + SRC_RE + r"(?![\w/])")
# 'Source:' prefix at start of description or start of a sentence/clause.
PREFIX_RE = re.compile(
    r"(?:^|[.;!?]\s+)((?:" + SRC_RE + r"|[A-Z]{2,}[A-Za-z0-9/&]*|[A-Z]{1,3}\d{2,})"
    r"(?: [A-Z][\w&]*){0,2}):")


def mdx_descriptions(path):
    t = open(path, encoding="utf-8").read()
    if not t.startswith("---"):
        return []
    fm = t.split("---", 2)[1]
    out = []
    for m in re.finditer(r"^description:\s*(.*)$", fm, re.M):
        v = m.group(1).strip()
        if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
            v = v[1:-1].replace('\\"', '"')
        line = t[: t.index(m.group(0))].count("\n") + 1
        out.append((line, v))
    return out


def ts_descriptions(path):
    t = open(path, encoding="utf-8").read()
    out = []
    for m in re.finditer(r"description:\s*(\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*'|`[^`]*`)", t, re.S):
        s = m.group(1)[1:-1]
        line = t[: m.start()].count("\n") + 1
        out.append((line, re.sub(r"\s+", " ", s.replace('\\"', '"').replace("\\'", "'")).strip()))
    return out


def check(desc, lo, hi):
    fails, warns = [], []
    for r in NOTE_RE:
        for m in r.finditer(desc):
            fails.append(("NOTE", m.group(0)))
    for m in PREFIX_RE.finditer(desc):
        fails.append(("PREFIX", m.group(1) + ":"))
    n = len(desc)
    if not (lo <= n <= hi):
        warns.append(("LENGTH", f"{n} chars (target {lo}-{hi})"))
    names = []
    for m in SOURCE_ANY.finditer(desc):
        if m.group(0) not in names:
            names.append(m.group(0))
    if len(names) >= 2:
        warns.append(("SOURCES", f"{len(names)} named: " + ", ".join(names)))
    return fails, warns


# ---------------------------------------------------------------- BODY MODE (v3)
BODY_EXTRA = [
    (r"\bdo not invent\b", re.I), (r"\bopened sources\b", re.I),
    (r"\bopened extension pages\b", re.I), (r"\bdo not print\b", re.I),
    (r"\bpages do not\b", re.I), (r"\bWriter\b", 0), (r"\bbrief\b", re.I),
    (r"SourceFact", 0),
]
WEAK_SRC = {r"\bstays\b(?! attached)", r"\bstay (?:as|a|an)\b", r"\bdistinct from\b",
            r"\bclocks?\b", r"\bflagged\b", r"\bleft un-?\w*", r"\bbrief\b"}
_seen = set()
BODY_RULES = []
for _p, _f in NOTE_PATTERNS + BODY_EXTRA:
    if _p in _seen:
        continue
    _seen.add(_p)
    BODY_RULES.append((re.compile(_p, _f), "WEAK" if _p in WEAK_SRC else "STRONG"))

TEXT_ATTRS = ("label", "title", "alt", "question", "answer", "caption", "summary")
TOOL_LIB = ["src/lib/dli.ts", "src/lib/water-change.ts"]


def _keep_newlines(s):
    return "\n" * s.count("\n")


def mdx_visible(path):
    """Yield (line, zone, text) for reader-visible text in one MDX post."""
    t = open(path, encoding="utf-8").read()
    out = []
    body_start = 0
    if t.startswith("---"):
        end = t.index("\n---", 3)
        fm = t[: end]
        for key in ("h1", "tldr"):
            for m in re.finditer(r"^" + key + r":\s*(.*)$", fm, re.M):
                v = m.group(1).strip()
                if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
                    v = v[1:-1]
                out.append((t[: m.start()].count("\n") + 1, "frontmatter:" + key, v))
        body_start = end + 4
    body = t[body_start:]
    offset = t[:body_start].count("\n")
    # strip constructs that never render, keeping line numbers stable
    body = re.sub(r"```.*?```", lambda m: _keep_newlines(m.group(0)), body, flags=re.S)
    body = re.sub(r"<!--.*?-->|\{/\*.*?\*/\}", lambda m: _keep_newlines(m.group(0)), body, flags=re.S)
    body = re.sub(r"^(?:import|export)\s.*$", "", body, flags=re.M)
    # zone map: inside <SourceFact> ... </SourceFact>
    zones = []
    for m in re.finditer(r"<SourceFact\b.*?</SourceFact>", body, re.S):
        zones.append((m.start(), m.end()))

    def zone_at(pos):
        return "sourcefact" if any(a <= pos < b for a, b in zones) else "body"

    # keep visible attribute values, drop the rest of each tag
    def tag_repl(m):
        tag = m.group(0)
        vals = [v for k, v in re.findall(r"\b(\w+)=\"([^\"]*)\"", tag) if k in TEXT_ATTRS]
        vals += [v for k, v in re.findall(r"\b(\w+)='([^']*)'", tag) if k in TEXT_ATTRS]
        return " ".join(vals) + _keep_newlines(tag) if vals else _keep_newlines(tag) or " "
    # do the replacement line by line so positions/zones stay roughly aligned
    lines = body.split("\n")
    pos = 0
    for i, ln in enumerate(lines):
        z = zone_at(pos + max(0, len(ln) - len(ln.lstrip())))
        pos += len(ln) + 1
        s = re.sub(r"<[/!]?[A-Za-z][^<>]*>", tag_repl, ln)
        s = re.sub(r"\]\([^)]*\)", "]", s)            # markdown link targets
        s = re.sub(r"https?://\S+", "", s)
        s = s.strip()
        if s and re.search(r"[A-Za-z]", s):
            out.append((offset + i + 1, z, s))
    return out


_SKIP_ATTR = re.compile(r"(?:className|href|key|id|src|type|name|htmlFor|rel|target|role|"
                        r"inputMode|pattern|step|min|max|aria-[\w-]+|data-[\w-]+|fill|stroke|d|"
                        r"viewBox|sizes|path|contentType)\s*[=:]\s*$")


def ts_visible(path):
    """Yield (line, zone, text) for prose-like string literals and JSX text in a TS/TSX file."""
    t = open(path, encoding="utf-8").read()
    t = re.sub(r"/\*.*?\*/", lambda m: _keep_newlines(m.group(0)), t, flags=re.S)
    t = re.sub(r"(?m)(^|[^:\"'`])//.*$", r"\1", t)
    out = []
    for m in re.finditer(r"\"(?:[^\"\\\n]|\\.)*\"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`", t, re.S):
        before = t[max(0, m.start() - 40): m.start()]
        if re.search(r"(?:import|from|require\()\s*$", before) or _SKIP_ATTR.search(before):
            continue
        s = m.group(0)[1:-1]
        if " " not in s.strip() or not re.search(r"[A-Za-z]{2}", s) or re.match(r"^[\w\-/.:#@ ]*$", s) and "/" in s:
            continue
        s = re.sub(r"\$\{[^}]*\}", "…", s)
        out.append((t[: m.start()].count("\n") + 1, "string", re.sub(r"\s+", " ", s).strip()))
    if path.endswith(".tsx"):
        # JSX whitespace expressions split text nodes around <Link>; treat them as spaces.
        t = re.sub(r"\{\s*(?:\"\s*\"|'\s*')\s*\}", " ", t)
        for m in re.finditer(r">([^<>{}]*[A-Za-z][^<>{}]*)<", t):
            s = re.sub(r"\s+", " ", m.group(1)).strip()
            if s and " " in s or (s and len(s) > 3):
                if re.match(r"^[\w.]+\s*(?:=>|&&|\?|\))", s):
                    continue
                out.append((t[: m.start()].count("\n") + 1, "jsx", s))
    return out


def body_main(a, R, excludes):
    targets = [(f, mdx_visible) for f in sorted(glob.glob(os.path.join(R, "content/posts/*.mdx")))]
    tool = sorted(set(glob.glob(os.path.join(R, "src/app/tools/**/*.tsx"), recursive=True)))
    tool += [os.path.join(R, p) for p in TOOL_LIB if os.path.exists(os.path.join(R, p))]
    targets += [(f, ts_visible) for f in tool]
    hits, scanned = [], 0
    for f, fn in targets:
        rel = os.path.relpath(f, R)
        if any(e and e in rel for e in excludes):
            continue
        for line, zone, text in fn(f):
            scanned += 1
            found = []
            for rx, sev in BODY_RULES:
                for m in rx.finditer(text):
                    found.append((sev, "NOTE", m.group(0)))
            for m in PREFIX_RE.finditer(text):
                found.append(("WEAK", "PREFIX", m.group(1) + ":"))
            if found:
                hits.append({"file": rel, "line": line, "zone": zone,
                             "severity": "STRONG" if any(s == "STRONG" for s, _, _ in found) else "WEAK",
                             "matches": [f"{s} {k}: {v}" for s, k, v in found], "text": text})
    if a.strong_only:
        hits = [h for h in hits if h["severity"] == "STRONG"]
    nstrong = sum(1 for h in hits if h["severity"] == "STRONG")
    nweak = len(hits) - nstrong
    if a.json:
        print(json.dumps({"mode": "body", "scanned_chunks": scanned, "strong": nstrong, "weak": nweak,
                          "hits": hits}, indent=1, ensure_ascii=False))
    else:
        per = {}
        for h in hits:
            d = per.setdefault(h["file"], [0, 0])
            d[0 if h["severity"] == "STRONG" else 1] += 1
        print(f"meta-lint v3 --body: {scanned} visible-text chunks scanned in {len(targets)} files; "
              f"{len(hits)} chunks with hits ({nstrong} STRONG, {nweak} WEAK-only) in {len(per)} files"
              f"{' [report-only]' if not a.strict else ' [--strict]'}")
        print("\nPer file (STRONG / WEAK-only):")
        for f, (s, w) in sorted(per.items(), key=lambda kv: (-kv[1][0], -kv[1][1], kv[0])):
            print(f"  {s:3d} / {w:3d}  {f}")
        for h in sorted(hits, key=lambda h: (h["severity"] != "STRONG", h["file"], h["line"])):
            txt = h["text"] if len(h["text"]) <= 240 else h["text"][:237] + "..."
            print(f"\n[{h['severity']}] {h['file']}:{h['line']} ({h['zone']})")
            for mm in h["matches"]:
                print(f"   x {mm}")
            print(f"   > {txt}")
    return 1 if (a.strict and nstrong) else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("repo", nargs="?", default=".")
    ap.add_argument("--exclude", nargs="*", default=[])
    ap.add_argument("--no-default-excludes", action="store_true")
    ap.add_argument("--min", type=int, default=70)
    ap.add_argument("--max", type=int, default=160)
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--quiet-warnings", action="store_true")
    ap.add_argument("--body", action="store_true", help="scan visible text (report-only)")
    ap.add_argument("--strict", action="store_true", help="with --body: exit 1 on STRONG hits")
    ap.add_argument("--strong-only", action="store_true", help="with --body: hide WEAK-only hits")
    a = ap.parse_args()
    R = os.path.abspath(a.repo)
    if not os.path.isdir(os.path.join(R, "content", "posts")):
        print(f"meta-lint: not a propagatehowto repo: {R}", file=sys.stderr)
        return 2
    excludes = list(a.exclude) + ([] if a.no_default_excludes else DEFAULT_EXCLUDES)
    if a.body:
        return body_main(a, R, list(a.exclude))
    targets = [(f, mdx_descriptions) for f in sorted(glob.glob(os.path.join(R, "content/posts/*.mdx")))]
    tsx = sorted(set(glob.glob(os.path.join(R, "src/app/**/page.tsx"), recursive=True)))
    tsx += [p for p in [os.path.join(R, "src/app/layout.tsx"), os.path.join(R, "src/lib/site.ts")] if os.path.exists(p)]
    targets += [(f, ts_descriptions) for f in tsx]
    scanned, results = 0, []
    for f, fn in targets:
        rel = os.path.relpath(f, R)
        for line, d in fn(f):
            scanned += 1
            key = f"{rel}:{line}"
            fails, warns = check(d, a.min, a.max)
            if fails or warns:
                results.append({"file": key, "chars": len(d),
                                "excluded": any(e and e in key for e in excludes),
                                "fail": [f"{k}: {v}" for k, v in fails],
                                "warn": [f"{k}: {v}" for k, v in warns], "description": d})
    live = [r for r in results if not r["excluded"]]
    nfail = sum(1 for r in live if r["fail"])
    nwarn = sum(1 for r in live if r["warn"] and not r["fail"])
    if a.json:
        print(json.dumps({"scanned": scanned, "fail": nfail, "warn_only": nwarn,
                          "excludes": excludes, "results": results}, indent=1, ensure_ascii=False))
    else:
        print(f"meta-lint v2: {scanned} descriptions scanned; {nfail} FAIL, {nwarn} WARN-only, "
              f"{len(results) - len(live)} excluded ({', '.join(excludes) or 'none'})")
        order = sorted(results, key=lambda r: (r["excluded"], not r["fail"]))
        for r in order:
            if r["excluded"]:
                tag = "EXCLUDED"
            elif r["fail"]:
                tag = "FAIL"
            else:
                if a.quiet_warnings:
                    continue
                tag = "WARN"
            print(f"\n[{tag}] {r['file']} ({r['chars']} chars)")
            for h in r["fail"]:
                print(f"   x {h}")
            for h in r["warn"]:
                print(f"   ! {h}")
            print(f"   > {r['description']}")
    return 1 if nfail else 0


if __name__ == "__main__":
    sys.exit(main())
