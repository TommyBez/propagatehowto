#!/usr/bin/env python3
"""meta-lint v2: catch internal-note / editor-voice leaks in meta descriptions.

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

Usage:
  meta-lint.py [REPO] [--exclude SUBSTR ...] [--no-default-excludes]
               [--min N] [--max N] [--json] [--quiet-warnings]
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


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("repo", nargs="?", default=".")
    ap.add_argument("--exclude", nargs="*", default=[])
    ap.add_argument("--no-default-excludes", action="store_true")
    ap.add_argument("--min", type=int, default=70)
    ap.add_argument("--max", type=int, default=160)
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--quiet-warnings", action="store_true")
    a = ap.parse_args()
    R = os.path.abspath(a.repo)
    if not os.path.isdir(os.path.join(R, "content", "posts")):
        print(f"meta-lint: not a propagatehowto repo: {R}", file=sys.stderr)
        return 2
    excludes = list(a.exclude) + ([] if a.no_default_excludes else DEFAULT_EXCLUDES)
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
