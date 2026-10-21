#!/usr/bin/env python3
"""check-source-links: warn-only dead/redirected SourceFact and source hrefs.

Extracts external http(s) citations from content/posts/*.mdx:
  - href= inside <SourceFact> (kind=sourcefact)
  - remaining href= and markdown [text](https://...) (kind=body)

Checks each unique URL with HEAD, then GET. Never follows redirects.
Live check exits 0. Usage / not-a-repo exits 2. Python 3, stdlib only.
"""
from __future__ import annotations

import argparse
import dataclasses
import json
import os
import re
import ssl
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Literal
from urllib.parse import urljoin, urlparse

HrefKind = Literal["sourcefact", "body"]
DeadReason = Literal["http", "soft_404"]

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
)
TIMEOUT = 12
RETRIES = 2
WORKERS = 4
TRANSIENT = {403, 429}
BODY_LIMIT = 8192
SOFT_404_PHRASES = (
    "no longer available",
    "page not found",
    "this page has been removed",
    "this page does not exist",
)
REDIRECTS = {301, 302, 303, 307, 308}
HEAD_FALLBACK = {403, 405, 501}
SOURCEFACT_RE = re.compile(r"<SourceFact\b.*?</SourceFact>", re.S | re.I)
HREF_RE = re.compile(r"""href\s*=\s*(?P<q>['"])(?P<url>.*?)(?P=q)""", re.I)
MD_LINK_RE = re.compile(r"\[[^\]\n]+\]\((https?://[^)\s]+)\)")
FENCE_RE = re.compile(r"```.*?```", re.S)
COMMENT_RE = re.compile(r"<!--.*?-->|\{/\*.*?\*/\}", re.S)
HTMLISH = re.compile(r"html|text/|xml|json", re.I)


@dataclasses.dataclass(frozen=True)
class Citation:
    page: str
    href: str
    line: int
    kind: HrefKind


@dataclasses.dataclass(frozen=True)
class Ok:
    kind: Literal["ok"] = "ok"
    http_status: int = 200


@dataclasses.dataclass(frozen=True)
class Redirected:
    kind: Literal["redirected"] = "redirected"
    http_status: int = 301
    location: str = ""


@dataclasses.dataclass(frozen=True)
class Dead:
    kind: Literal["dead"] = "dead"
    http_status: int | None = None
    reason: DeadReason = "http"
    detail: str = ""


@dataclasses.dataclass(frozen=True)
class CheckError:
    kind: Literal["error"] = "error"
    detail: str = ""


UrlStatus = Ok | Redirected | Dead | CheckError


@dataclasses.dataclass(frozen=True)
class Finding:
    citation: Citation
    status: UrlStatus


@dataclasses.dataclass(frozen=True)
class PageFindings:
    page: str
    dead: tuple[Finding, ...]
    redirected: tuple[Finding, ...]
    errors: tuple[Finding, ...]


@dataclasses.dataclass(frozen=True)
class Report:
    pages: tuple[PageFindings, ...]
    unique_checked: int
    citation_count: int


def _keep_newlines(s: str) -> str:
    return "\n" * s.count("\n")


def _split_frontmatter(text: str) -> tuple[str, int]:
    if not text.startswith("---"):
        return text, 0
    end = text.find("\n---", 3)
    if end < 0:
        return text, 0
    head = text[: end + 4]
    return text[end + 4 :], head.count("\n")


def is_external_http(href: str) -> bool:
    h = href.strip()
    return h.startswith("http://") or h.startswith("https://")


def _line_at(text: str, pos: int, offset: int) -> int:
    return offset + text.count("\n", 0, pos) + 1


def extract_citations(mdx_text: str, page: str) -> tuple[Citation, ...]:
    body, offset = _split_frontmatter(mdx_text)
    cleaned = FENCE_RE.sub(lambda m: _keep_newlines(m.group(0)), body)
    cleaned = COMMENT_RE.sub(lambda m: _keep_newlines(m.group(0)), cleaned)
    found: list[Citation] = []
    seen: set[str] = set()

    def add(href: str, pos: int, kind: HrefKind) -> None:
        url = href.strip()
        if not is_external_http(url) or url in seen:
            return
        seen.add(url)
        found.append(Citation(page, url, _line_at(cleaned, pos, offset), kind))

    ranges = [(m.start(), m.end()) for m in SOURCEFACT_RE.finditer(cleaned)]

    def in_sourcefact(pos: int) -> bool:
        return any(a <= pos < b for a, b in ranges)

    for m in HREF_RE.finditer(cleaned):
        add(m.group("url"), m.start(), "sourcefact" if in_sourcefact(m.start()) else "body")
    for m in MD_LINK_RE.finditer(cleaned):
        add(m.group(1), m.start(), "sourcefact" if in_sourcefact(m.start()) else "body")
    return tuple(found)


def classify_response(
    status: int,
    location: str | None,
    body_prefix: str | None,
    content_type: str | None,
) -> UrlStatus:
    if status in REDIRECTS:
        return Redirected(http_status=status, location=(location or "").strip())
    if status in TRANSIENT:
        return CheckError(detail=f"HTTP {status} blocked or rate-limited")
    if 400 <= status <= 599:
        return Dead(http_status=status, reason="http", detail=f"HTTP {status}")
    if 200 <= status < 300:
        if content_type and not HTMLISH.search(content_type):
            return Ok(http_status=status)
        blob = (body_prefix or "").lower()
        for phrase in SOFT_404_PHRASES:
            if phrase in blob:
                return Dead(http_status=status, reason="soft_404", detail=phrase)
        return Ok(http_status=status)
    return CheckError(detail=f"unexpected HTTP {status}")


class _Redirect(Exception):
    def __init__(self, code: int, location: str):
        self.code = code
        self.location = location


class _NoFollow(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise _Redirect(code, headers.get("Location") or newurl)


@dataclasses.dataclass(frozen=True)
class RawResponse:
    status: int
    location: str | None
    body_prefix: str | None
    content_type: str | None


def default_fetch(url: str, method: str) -> RawResponse:
    req = urllib.request.Request(url, method=method, headers={"User-Agent": UA, "Accept": "*/*"})
    opener = urllib.request.build_opener(
        _NoFollow,
        urllib.request.HTTPSHandler(context=ssl.create_default_context()),
    )
    try:
        with opener.open(req, timeout=TIMEOUT) as resp:
            ctype = resp.headers.get("Content-Type")
            body = None
            if method == "GET" and ctype and HTMLISH.search(ctype):
                body = resp.read(BODY_LIMIT).decode("utf-8", "replace")
            return RawResponse(resp.getcode() or 200, resp.headers.get("Location"), body, ctype)
    except _Redirect as e:
        return RawResponse(e.code, e.location, None, None)
    except urllib.error.HTTPError as e:
        if e.code in REDIRECTS:
            return RawResponse(e.code, e.headers.get("Location"), None, e.headers.get("Content-Type"))
        body = None
        ctype = e.headers.get("Content-Type") if e.headers else None
        if method == "GET":
            try:
                body = e.read(BODY_LIMIT).decode("utf-8", "replace")
            except Exception:
                body = None
        return RawResponse(e.code, e.headers.get("Location") if e.headers else None, body, ctype)


def check_url(url: str, fetch=default_fetch) -> UrlStatus:
    last_err = "no attempt"
    for attempt in range(RETRIES + 1):
        try:
            try:
                head = fetch(url, "HEAD")
            except Exception as e:
                last_err = f"HEAD {type(e).__name__}: {e}"
                head = None
            if head is not None:
                loc = urljoin(url, head.location) if head.location else None
                if head.status in REDIRECTS:
                    return classify_response(head.status, loc, None, head.content_type)
                if 400 <= head.status <= 599 and head.status not in HEAD_FALLBACK:
                    return classify_response(head.status, loc, head.body_prefix, head.content_type)
            got = fetch(url, "GET")
            loc = urljoin(url, got.location) if got.location else None
            st = classify_response(got.status, loc, got.body_prefix, got.content_type)
            if isinstance(st, CheckError) and got.status in TRANSIENT and attempt < RETRIES:
                last_err = st.detail
                time.sleep(1 * (attempt + 1))
                continue
            return st
        except Exception as e:
            last_err = f"{type(e).__name__}: {e}"
            if attempt < RETRIES:
                time.sleep(1 * (attempt + 1))
    return CheckError(detail=last_err)


def join_report(citations: tuple[Citation, ...], statuses: dict[str, UrlStatus]) -> Report:
    by_page: dict[str, list[Citation]] = {}
    for c in citations:
        by_page.setdefault(c.page, []).append(c)
    pages = []
    for page in sorted(by_page):
        dead, redirected, errors = [], [], []
        for c in by_page[page]:
            st = statuses[c.href]
            item = Finding(c, st)
            if isinstance(st, Redirected):
                redirected.append(item)
            elif isinstance(st, Dead):
                dead.append(item)
            elif isinstance(st, CheckError):
                errors.append(item)
            elif isinstance(st, Ok):
                pass
            else:
                raise TypeError(st)
        if dead or redirected or errors:
            pages.append(PageFindings(page, tuple(dead), tuple(redirected), tuple(errors)))
    return Report(tuple(pages), len(statuses), len(citations))


def render_markdown(report: Report) -> str:
    lines = [
        "# Source link check",
        "",
        f"Checked {report.unique_checked} unique hrefs from {report.citation_count} citations.",
        "",
    ]
    if not report.pages:
        lines.append("No dead, redirected, or error hrefs.")
        lines.append("")
        return "\n".join(lines)
    for p in report.pages:
        lines.append(f"## {p.page}")
        lines.append("")
        if p.dead:
            lines.append("Dead:")
            for f in p.dead:
                st = f.status
                assert isinstance(st, Dead)
                lines.append(f"- {f.citation.href} (line {f.citation.line}, {st.reason}, {st.detail})")
            lines.append("")
        if p.redirected:
            lines.append("Redirected:")
            for f in p.redirected:
                st = f.status
                assert isinstance(st, Redirected)
                lines.append(f"- {f.citation.href} -> {st.location} ({st.http_status}, line {f.citation.line})")
            lines.append("")
        if p.errors:
            lines.append("Errors:")
            for f in p.errors:
                st = f.status
                assert isinstance(st, CheckError)
                lines.append(f"- {f.citation.href} (line {f.citation.line}, {st.detail})")
            lines.append("")
    return "\n".join(lines)


def _finding_json(f: Finding) -> dict:
    return {
        "href": f.citation.href,
        "line": f.citation.line,
        "cite": f.citation.kind,
        "status": dataclasses.asdict(f.status),
    }


def render_json(report: Report) -> str:
    pages = []
    for p in report.pages:
        pages.append({
            "page": p.page,
            "dead": [_finding_json(f) for f in p.dead],
            "redirected": [_finding_json(f) for f in p.redirected],
            "errors": [_finding_json(f) for f in p.errors],
        })
    return json.dumps({
        "unique_checked": report.unique_checked,
        "citation_count": report.citation_count,
        "pages": pages,
    }, indent=1, ensure_ascii=False)


def extract_repo(repo: str) -> tuple[Citation, ...]:
    posts = os.path.join(repo, "content", "posts")
    out: list[Citation] = []
    for name in sorted(os.listdir(posts)):
        if not name.endswith(".mdx"):
            continue
        rel = os.path.join("content", "posts", name)
        with open(os.path.join(repo, rel), encoding="utf-8") as fh:
            text = fh.read()
        out.extend(extract_citations(text, rel))
    return tuple(out)


def check_citations(citations: tuple[Citation, ...], fetch=default_fetch) -> Report:
    urls = sorted({c.href for c in citations})
    host_locks: dict[str, threading.Lock] = {}
    host_guard = threading.Lock()
    statuses: dict[str, UrlStatus] = {}

    def lock_for(url: str) -> threading.Lock:
        host = urlparse(url).hostname or ""
        with host_guard:
            if host not in host_locks:
                host_locks[host] = threading.Lock()
            return host_locks[host]

    def one(url: str) -> tuple[str, UrlStatus]:
        with lock_for(url):
            return url, check_url(url, fetch)

    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = [pool.submit(one, u) for u in urls]
        for fut in as_completed(futs):
            url, st = fut.result()
            statuses[url] = st
    return join_report(citations, statuses)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("repo", nargs="?", default=".")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--markdown", dest="markdown_path")
    ap.add_argument("--json-out", dest="json_out")
    ap.add_argument("--extract-only", action="store_true")
    a = ap.parse_args(argv)
    repo = os.path.abspath(a.repo)
    if not os.path.isdir(os.path.join(repo, "content", "posts")):
        print(f"check-source-links: not a propagatehowto repo: {repo}", file=sys.stderr)
        return 2
    citations = extract_repo(repo)
    if a.extract_only:
        payload = {
            "citation_count": len(citations),
            "unique": len({c.href for c in citations}),
            "citations": [dataclasses.asdict(c) for c in citations],
        }
        text = json.dumps(payload, indent=1, ensure_ascii=False) if a.json or a.json_out else None
        if a.json or not a.markdown_path:
            print(text or "\n".join(f"{c.page}:{c.line} {c.kind} {c.href}" for c in citations))
        if a.json_out:
            with open(a.json_out, "w", encoding="utf-8") as fh:
                fh.write(json.dumps(payload, indent=1, ensure_ascii=False) + "\n")
        return 0
    report = check_citations(citations)
    md = render_markdown(report)
    js = render_json(report)
    if a.markdown_path:
        with open(a.markdown_path, "w", encoding="utf-8") as fh:
            fh.write(md)
    if a.json_out:
        with open(a.json_out, "w", encoding="utf-8") as fh:
            fh.write(js + "\n")
    print(js if a.json else md)
    return 0


if __name__ == "__main__":
    sys.exit(main())
