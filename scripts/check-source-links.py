#!/usr/bin/env python3
"""Warn-only SourceFact and body source href check. Python 3, stdlib only.

Extracts external http(s) citations from content/posts/*.mdx.
Each href is checked with its own cookie jar and its redirects are followed
(up to MAX_REDIRECTS hops); the verdict is the final hop's status. A redirect
chain that never lands on a 2xx is dead (reason "redirect"). A chain through a
permanent redirect (301/308) that lands on a 2xx is reported as redirected,
with the final URL. Temporary-only chains that land on a 2xx (locale or cookie
redirects) are ok.
Requests send browser headers (User-Agent, Accept, Accept-Language). A TLS
failure or an HTTP 403 that survives the retries is "unverifiable": the checker
could not see the page, so it is neither a pass nor a dead link, and it is
reported in its own bucket.
Live check exits 0. Usage or a missing content/posts tree exits 2.
"""
from __future__ import annotations

import argparse
import dataclasses
import http.client
import http.cookiejar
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
DeadReason = Literal["http", "soft_404", "redirect"]
UnverifiableReason = Literal["tls", "forbidden"]

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
)
BROWSER_HEADERS = {
    "User-Agent": UA,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}
TIMEOUT = 12
RETRIES = 2
BACKOFF = (1, 2)
WORKERS = 4
BODY_LIMIT = 8192
SOFT_404_PHRASES = (
    "no longer available",
    "page not found",
    "this page has been removed",
    "this page does not exist",
)
REDIRECTS = {301, 302, 303, 307, 308}
PERMANENT_REDIRECTS = {301, 308}
MAX_REDIRECTS = 10
HEAD_FALLBACK = {403, 405, 501}
TRANSIENT = {403, 429}
SOURCEFACT_RE = re.compile(r"<SourceFact\b.*?</SourceFact>", re.S)
HREF_RE = re.compile(r"""href\s*=\s*(?P<q>['"])(?P<url>.*?)(?P=q)""", re.I)
MD_LINK_RE = re.compile(r"\[[^\]\n]+\]\((https?://[^)\s]+)\)")
FENCE_RE = re.compile(r"```.*?```", re.S)
COMMENT_RE = re.compile(r"<!--.*?-->|\{/\*.*?\*/\}", re.S)
_TRANSPORT = (OSError, http.client.HTTPException)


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
class Unverifiable:
    """The page could not be seen (TLS failure or 403). Not a pass, not dead."""

    kind: Literal["unverifiable"] = "unverifiable"
    http_status: int | None = None
    reason: UnverifiableReason = "forbidden"
    detail: str = ""


@dataclasses.dataclass(frozen=True)
class CheckError:
    kind: Literal["error"] = "error"
    detail: str = ""


UrlStatus = Ok | Redirected | Dead | Unverifiable | CheckError


@dataclasses.dataclass(frozen=True)
class PageFindings:
    page: str
    dead: tuple[tuple[Citation, Dead], ...]
    redirected: tuple[tuple[Citation, Redirected], ...]
    unverifiable: tuple[tuple[Citation, Unverifiable], ...]
    errors: tuple[tuple[Citation, CheckError], ...]


@dataclasses.dataclass(frozen=True)
class Report:
    pages: tuple[PageFindings, ...]
    unique_checked: int
    citation_count: int
    counts: dict[str, int] = dataclasses.field(default_factory=dict)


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


def _is_html(content_type: str | None) -> bool:
    if not content_type:
        return False
    main = content_type.split(";", 1)[0].strip().lower()
    return main in ("text/html", "application/xhtml+xml")


def extract_citations(mdx_text: str, page: str) -> tuple[Citation, ...]:
    body, offset = _split_frontmatter(mdx_text)
    cleaned = FENCE_RE.sub(lambda m: _keep_newlines(m.group(0)), body)
    cleaned = COMMENT_RE.sub(lambda m: _keep_newlines(m.group(0)), cleaned)
    ranges = [(m.start(), m.end()) for m in SOURCEFACT_RE.finditer(cleaned)]

    def in_sourcefact(pos: int) -> bool:
        return any(a <= pos < b for a, b in ranges)

    pending: list[tuple[int, str, HrefKind]] = []
    for m in HREF_RE.finditer(cleaned):
        kind: HrefKind = "sourcefact" if in_sourcefact(m.start()) else "body"
        pending.append((m.start(), m.group("url"), kind))
    for m in MD_LINK_RE.finditer(cleaned):
        kind = "sourcefact" if in_sourcefact(m.start()) else "body"
        pending.append((m.start(), m.group(1), kind))
    pending.sort(key=lambda item: item[0])

    found: list[Citation] = []
    seen: set[str] = set()
    for pos, href, kind in pending:
        url = href.strip()
        if not is_external_http(url) or url in seen:
            continue
        seen.add(url)
        found.append(Citation(page, url, _line_at(cleaned, pos, offset), kind))
    return tuple(found)


def classify_response(
    status: int,
    location: str | None,
    body_prefix: str | None,
    content_type: str | None,
) -> UrlStatus:
    if status in REDIRECTS:
        return Redirected(http_status=status, location=(location or "").strip())
    if 400 <= status <= 599:
        if status == 403:
            return Unverifiable(http_status=403, reason="forbidden", detail="HTTP 403 forbidden")
        if status in TRANSIENT:
            return CheckError(detail=f"HTTP {status} rate-limited")
        return Dead(http_status=status, reason="http", detail=f"HTTP {status}")
    if 200 <= status < 300:
        if content_type is None or _is_html(content_type):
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
    def http_error_302(self, req, fp, code, msg, headers):
        location = headers.get("Location") if headers else None
        if fp is not None:
            try:
                fp.read(BODY_LIMIT)
            except _TRANSPORT:
                pass
            fp.close()
        raise _Redirect(code, location or "")

    http_error_301 = http_error_303 = http_error_307 = http_error_308 = http_error_302


@dataclasses.dataclass(frozen=True)
class RawResponse:
    status: int
    location: str | None
    body_prefix: str | None
    content_type: str | None


def default_fetch(url: str, method: str, jar: http.cookiejar.CookieJar | None = None) -> RawResponse:
    """One request, no redirect following. Cookies set by the response land in jar."""
    req = urllib.request.Request(url, method=method, headers=dict(BROWSER_HEADERS))
    handlers: list = [
        _NoFollow,
        urllib.request.HTTPSHandler(context=ssl.create_default_context()),
    ]
    if jar is not None:
        handlers.append(urllib.request.HTTPCookieProcessor(jar))
    opener = urllib.request.build_opener(*handlers)
    try:
        with opener.open(req, timeout=TIMEOUT) as resp:
            ctype = resp.headers.get("Content-Type")
            body = None
            if method == "GET" and (ctype is None or _is_html(ctype)):
                body = resp.read(BODY_LIMIT).decode("utf-8", "replace")
            return RawResponse(resp.getcode() or 200, resp.headers.get("Location"), body, ctype)
    except _Redirect as e:
        return RawResponse(e.code, e.location or None, None, None)
    except urllib.error.HTTPError as e:
        headers = e.headers
        return RawResponse(
            e.code,
            headers.get("Location") if headers else None,
            None,
            headers.get("Content-Type") if headers else None,
        )


def _status_from_raw(url: str, raw: RawResponse) -> UrlStatus:
    loc = urljoin(url, raw.location) if raw.location else None
    return classify_response(raw.status, loc, raw.body_prefix, raw.content_type)


def _head_is_final(raw: RawResponse) -> bool:
    if raw.status in REDIRECTS:
        return True
    if raw.status in HEAD_FALLBACK:
        return False
    if 400 <= raw.status <= 599:
        return True
    if 200 <= raw.status < 300 and raw.content_type and not _is_html(raw.content_type):
        return True
    return False


def _probe(url: str, fetch) -> RawResponse:
    try:
        head = fetch(url, "HEAD")
    except _TRANSPORT:
        return fetch(url, "GET")
    if _head_is_final(head):
        return head
    return fetch(url, "GET")


def session_fetch():
    """A fetch bound to a fresh cookie jar, shared by every hop and retry of one href."""
    jar = http.cookiejar.CookieJar()

    def fetch(url: str, method: str) -> RawResponse:
        return default_fetch(url, method, jar)

    return fetch


def _follow(url: str, fetch) -> tuple[RawResponse, UrlStatus]:
    """Follow redirects by hand and judge the final hop."""
    hop_url = url
    permanent: int | None = None
    raw = _probe(hop_url, fetch)
    hops = 0
    while raw.status in REDIRECTS:
        location = (raw.location or "").strip()
        if not location:
            return raw, Dead(
                http_status=raw.status,
                reason="redirect",
                detail=f"HTTP {raw.status} without Location at {hop_url}",
            )
        if hops >= MAX_REDIRECTS:
            return raw, Dead(
                http_status=raw.status,
                reason="redirect",
                detail=(
                    f"{hops} redirects without a final 2xx "
                    f"(last HTTP {raw.status} to {urljoin(hop_url, location)})"
                ),
            )
        if permanent is None and raw.status in PERMANENT_REDIRECTS:
            permanent = raw.status
        hop_url = urljoin(hop_url, location)
        hops += 1
        raw = _probe(hop_url, fetch)
    st = _status_from_raw(hop_url, raw)
    if hops and isinstance(st, Dead):
        st = dataclasses.replace(st, detail=f"{st.detail} after {hops} redirect(s) to {hop_url}")
    elif isinstance(st, Ok) and permanent is not None and hop_url != url:
        st = Redirected(http_status=permanent, location=hop_url)
    return raw, st


def tls_failure(exc: BaseException) -> ssl.SSLError | None:
    """The TLS error behind exc, if any (urllib wraps it in URLError.reason)."""
    if isinstance(exc, ssl.SSLError):
        return exc
    reason = getattr(exc, "reason", None)
    if isinstance(reason, ssl.SSLError):
        return reason
    return None


def check_url(url: str, fetch=None, *, sleep=time.sleep) -> UrlStatus:
    if fetch is None:
        fetch = session_fetch()
    last_err = "no attempt"
    for attempt in range(RETRIES + 1):
        try:
            raw, st = _follow(url, fetch)
        except _TRANSPORT as exc:
            tls = tls_failure(exc)
            if tls is not None:
                return Unverifiable(reason="tls", detail=f"TLS {type(tls).__name__}: {tls}")
            last_err = f"{type(exc).__name__}: {exc}"
            if attempt < RETRIES:
                sleep(BACKOFF[attempt])
            continue
        if isinstance(st, (CheckError, Unverifiable)) and raw.status in TRANSIENT and attempt < RETRIES:
            last_err = st.detail
            sleep(BACKOFF[attempt])
            continue
        return st
    return CheckError(detail=last_err)


def join_report(citations: tuple[Citation, ...], statuses: dict[str, UrlStatus]) -> Report:
    by_page: dict[str, list[Citation]] = {}
    for c in citations:
        by_page.setdefault(c.page, []).append(c)
    pages = []
    for page in sorted(by_page):
        dead, redirected, unverifiable, errors = [], [], [], []
        for c in by_page[page]:
            st = statuses[c.href]
            if isinstance(st, Redirected):
                redirected.append((c, st))
            elif isinstance(st, Dead):
                dead.append((c, st))
            elif isinstance(st, Unverifiable):
                unverifiable.append((c, st))
            elif isinstance(st, CheckError):
                errors.append((c, st))
            elif isinstance(st, Ok):
                continue
            else:
                raise TypeError(type(st))
        if dead or redirected or unverifiable or errors:
            pages.append(
                PageFindings(page, tuple(dead), tuple(redirected), tuple(unverifiable), tuple(errors))
            )
    counts = {k: 0 for k in ("ok", "redirected", "dead", "unverifiable", "error")}
    for st in statuses.values():
        counts[st.kind] += 1
    return Report(tuple(pages), len(statuses), len(citations), counts)


def render_markdown(report: Report) -> str:
    lines = [
        "# Source link check",
        "",
        f"Checked {report.unique_checked} unique hrefs from {report.citation_count} citations.",
        "",
        "Unique hrefs: " + ", ".join(f"{k} {v}" for k, v in report.counts.items()) + ".",
        "Unverifiable = TLS failure or HTTP 403: not a pass, not dead. Check by hand in a browser.",
        "",
    ]
    if not report.pages:
        lines.append("No dead, redirected, unverifiable, or error hrefs.")
        lines.append("")
        return "\n".join(lines)
    for p in report.pages:
        lines.append(f"## {p.page}")
        lines.append("")
        if p.dead:
            lines.append("Dead:")
            for cite, st in p.dead:
                lines.append(f"- {cite.href} (line {cite.line}, {st.reason}, {st.detail})")
            lines.append("")
        if p.redirected:
            lines.append("Redirected:")
            for cite, st in p.redirected:
                lines.append(f"- {cite.href} to {st.location} ({st.http_status}, line {cite.line})")
            lines.append("")
        if p.unverifiable:
            lines.append("Unverifiable (not pass, not dead):")
            for cite, st in p.unverifiable:
                lines.append(f"- {cite.href} (line {cite.line}, {st.reason}, {st.detail})")
            lines.append("")
        if p.errors:
            lines.append("Errors:")
            for cite, st in p.errors:
                lines.append(f"- {cite.href} (line {cite.line}, {st.detail})")
            lines.append("")
    return "\n".join(lines)


def _pair_json(cite: Citation, status: UrlStatus) -> dict:
    return {
        "href": cite.href,
        "line": cite.line,
        "cite": cite.kind,
        "status": dataclasses.asdict(status),
    }


def render_json(report: Report) -> str:
    pages = []
    for p in report.pages:
        pages.append({
            "page": p.page,
            "dead": [_pair_json(cite, st) for cite, st in p.dead],
            "redirected": [_pair_json(cite, st) for cite, st in p.redirected],
            "unverifiable": [_pair_json(cite, st) for cite, st in p.unverifiable],
            "errors": [_pair_json(cite, st) for cite, st in p.errors],
        })
    return json.dumps({
        "unique_checked": report.unique_checked,
        "citation_count": report.citation_count,
        "counts": report.counts,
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


def check_citations(citations: tuple[Citation, ...], fetch=None, *, sleep=time.sleep) -> Report:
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
            return url, check_url(url, fetch, sleep=sleep)

    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futs = [pool.submit(one, u) for u in urls]
        for fut in as_completed(futs):
            url, st = fut.result()
            statuses[url] = st
    return join_report(citations, statuses)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(
        prog="check-source-links.py",
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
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
        lines = "\n".join(f"{c.page}:{c.line} {c.kind} {c.href}" for c in citations)
        blob = json.dumps(payload, indent=1, ensure_ascii=False)
        print(blob if a.json else lines)
        if a.json_out:
            with open(a.json_out, "w", encoding="utf-8") as fh:
                fh.write(blob + "\n")
        if a.markdown_path:
            with open(a.markdown_path, "w", encoding="utf-8") as fh:
                fh.write(lines + ("\n" if lines else ""))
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
