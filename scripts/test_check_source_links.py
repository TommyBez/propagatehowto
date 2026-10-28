#!/usr/bin/env python3
"""Behavior tests for the source-link checker. No internet: live tests use a 127.0.0.1 server."""
import contextlib
import importlib.util
import io
import json
import socket
import ssl
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCRIPT = HERE / "check-source-links.py"
FIXTURES = HERE / "fixtures" / "source-links"

UCANR = "https://ucanr.edu/blog/under-solano-sun/article/pruning-holiday-cactus"
ST165 = "https://ask.ifas.ufl.edu/publication/ST165"
EP238 = "https://ask.ifas.ufl.edu/publication/EP238"
PDF = "https://www.uaex.uada.edu/publications/PDF/FSA-2095.pdf"
DOI = "https://doi.org/10.3390/horticulturae9101122"
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
)


def load_mod():
    spec = importlib.util.spec_from_file_location("check_source_links", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    sys.modules["check_source_links"] = mod
    spec.loader.exec_module(mod)
    return mod


MOD = load_mod()


def fixture(name: str) -> str:
    return (FIXTURES / name).read_text(encoding="utf-8")


def write_repo(tmp: str, name: str, text: str) -> None:
    posts = Path(tmp) / "content" / "posts"
    posts.mkdir(parents=True)
    (posts / name).write_text(text, encoding="utf-8")


class ExtractTests(unittest.TestCase):
    def test_typical_sourcefact_href(self):
        cites = MOD.extract_citations(fixture("typical-sourcefact.mdx"), "content/posts/typical.mdx")
        self.assertEqual(
            [(c.kind, c.line, c.href) for c in cites],
            [("sourcefact", 14, "https://yardandgarden.extension.iastate.edu/faq/example")],
        )

    def test_multi_href_and_body_markdown_in_document_order(self):
        cites = MOD.extract_citations(fixture("multi-href-and-body.mdx"), "content/posts/multi.mdx")
        self.assertEqual(
            [(c.kind, c.line, c.href) for c in cites],
            [
                ("body", 8, UCANR),
                ("sourcefact", 12, ST165),
                ("sourcefact", 14, EP238),
            ],
        )

    def test_noise_keeps_real_links_only(self):
        cites = MOD.extract_citations(fixture("noise.mdx"), "content/posts/noise.mdx")
        self.assertEqual(
            [(c.kind, c.href) for c in cites],
            [
                ("body", PDF),
                ("sourcefact", DOI),
                ("body", "https://example.com/single-quoted"),
            ],
        )
        hrefs = [c.href for c in cites]
        for skipped in (
            "https://example.com/in-frontmatter",
            "https://example.com/in-a-fence",
            "https://example.com/in-a-comment",
            "https://example.com/in-jsx-comment",
            "/local-only",
            "/also-local",
            "mailto:x@example.com",
            "#section",
            "//example.com/protocol-relative",
        ):
            self.assertNotIn(skipped, hrefs)

    def test_first_occurrence_per_page_and_href(self):
        text = (
            "---\ntitle: x\n---\n"
            "<SourceFact label=\"a\">"
            "<a href=\"https://example.com/once\">one</a>"
            "</SourceFact>\n"
            "<a href=\"https://example.com/once\">again</a>\n"
        )
        cites = MOD.extract_citations(text, "content/posts/dup.mdx")
        self.assertEqual(len(cites), 1)
        self.assertEqual(cites[0].kind, "sourcefact")
        self.assertEqual(cites[0].href, "https://example.com/once")

    def test_http_scheme_kept(self):
        text = (
            "<SourceFact label=\"x\">"
            "<a href=\"http://www.hort.cornell.edu/4hplants/Flowers/BostonFern.html\">x</a>"
            "</SourceFact>"
        )
        cites = MOD.extract_citations(text, "content/posts/x.mdx")
        self.assertEqual(
            cites[0].href,
            "http://www.hort.cornell.edu/4hplants/Flowers/BostonFern.html",
        )
        self.assertEqual(cites[0].kind, "sourcefact")

    def test_is_external_http(self):
        self.assertTrue(MOD.is_external_http("https://example.com/a"))
        self.assertTrue(MOD.is_external_http("  http://example.com/a"))
        self.assertFalse(MOD.is_external_http("/water-propagation"))
        self.assertFalse(MOD.is_external_http("#section"))
        self.assertFalse(MOD.is_external_http("mailto:a@b.c"))
        self.assertFalse(MOD.is_external_http("//example.com/a"))
        self.assertFalse(MOD.is_external_http("example.com/a"))


class ClassifyTests(unittest.TestCase):
    def test_ok_html(self):
        st = MOD.classify_response(200, None, "<html><title>Ok</title>", "text/html")
        self.assertEqual(st.kind, "ok")
        self.assertEqual(st.http_status, 200)

    def test_redirect(self):
        st = MOD.classify_response(301, "https://new.example/page", None, None)
        self.assertEqual(st.kind, "redirected")
        self.assertEqual(st.location, "https://new.example/page")
        self.assertEqual(st.http_status, 301)

    def test_http_dead(self):
        st = MOD.classify_response(404, None, "missing", "text/html")
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "http")
        self.assertEqual(st.http_status, 404)

    def test_403_is_unverifiable_not_dead(self):
        st = MOD.classify_response(403, None, "denied", "text/html")
        self.assertEqual(st.kind, "unverifiable")
        self.assertEqual(st.reason, "forbidden")
        self.assertEqual(st.http_status, 403)

    def test_429_is_rate_limited_error(self):
        st = MOD.classify_response(429, None, "slow down", "text/html")
        self.assertEqual(st.kind, "error")
        self.assertIn("429", st.detail)

    def test_soft_404_phrases(self):
        for phrase in (
            "no longer available",
            "page not found",
            "this page has been removed",
            "this page does not exist",
        ):
            st = MOD.classify_response(200, None, f"Sorry, {phrase}.", "text/html; charset=utf-8")
            self.assertEqual(st.kind, "dead", phrase)
            self.assertEqual(st.reason, "soft_404")
            self.assertEqual(st.detail, phrase)

    def test_pdf_ignores_soft_phrase(self):
        st = MOD.classify_response(200, None, "page not found", "application/pdf")
        self.assertEqual(st.kind, "ok")

    def test_json_ignores_soft_phrase(self):
        st = MOD.classify_response(200, None, "page not found", "application/json")
        self.assertEqual(st.kind, "ok")


class CheckUrlTests(unittest.TestCase):
    def test_head_redirect_skips_get_and_follows(self):
        calls = []

        def fetch(url, method):
            calls.append((method, url))
            if url == "https://old.example/x":
                return MOD.RawResponse(301, "https://new.example/x", None, None)
            return MOD.RawResponse(200, None, None, "application/pdf")

        st = MOD.check_url("https://old.example/x", fetch)
        self.assertEqual(st.kind, "redirected")
        self.assertEqual(st.http_status, 301)
        self.assertEqual(st.location, "https://new.example/x")
        self.assertEqual(calls, [("HEAD", "https://old.example/x"), ("HEAD", "https://new.example/x")])

    def test_relative_redirect_is_resolved(self):
        def fetch(url, method):
            if url.endswith("/old-path"):
                return MOD.RawResponse(301, "/new-path", None, None)
            return MOD.RawResponse(200, None, "<html>ok</html>", "text/html")

        st = MOD.check_url("https://old.example/old-path", fetch)
        self.assertEqual(st.kind, "redirected")
        self.assertEqual(st.location, "https://old.example/new-path")

    def test_temporary_redirect_landing_on_200_is_ok(self):
        def fetch(url, method):
            if url.endswith("/EP244"):
                return MOD.RawResponse(307, "/publication/EP244?lang=en", None, None)
            return MOD.RawResponse(200, None, "<html>ok</html>", "text/html")

        st = MOD.check_url("https://ask.example/publication/EP244", fetch)
        self.assertEqual(st.kind, "ok")

    def test_307_loop_never_landing_on_200_is_dead(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            return MOD.RawResponse(307, url, None, None)

        st = MOD.check_url("https://ask.example/publication/EP244", fetch)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "redirect")
        self.assertEqual(st.http_status, 307)
        self.assertEqual(len(calls), MOD.MAX_REDIRECTS + 1)

    def test_307_to_404_is_dead_with_final_status(self):
        def fetch(url, method):
            if url.endswith("/start"):
                return MOD.RawResponse(307, "/gone", None, None)
            return MOD.RawResponse(404, None, None, "text/html")

        st = MOD.check_url("https://ask.example/start", fetch)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "http")
        self.assertEqual(st.http_status, 404)
        self.assertIn("https://ask.example/gone", st.detail)

    def test_redirect_without_location_is_dead(self):
        def fetch(url, method):
            return MOD.RawResponse(307, None, None, None)

        st = MOD.check_url("https://ask.example/start", fetch)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "redirect")

    def test_head_404_skips_get(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            return MOD.RawResponse(404, None, None, "text/html")

        st = MOD.check_url("https://old.example/missing", fetch)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "http")
        self.assertEqual(calls, ["HEAD"])

    def test_head_405_falls_back_to_get(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            if method == "HEAD":
                return MOD.RawResponse(405, None, None, None)
            return MOD.RawResponse(200, None, "<html>ok</html>", "text/html")

        st = MOD.check_url("https://old.example/get-only", fetch)
        self.assertEqual(st.kind, "ok")
        self.assertEqual(calls, ["HEAD", "GET"])

    def test_head_403_then_get_403_is_unverifiable(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            return MOD.RawResponse(403, None, "denied", "text/html")

        st = MOD.check_url(
            "https://example.com/blocked",
            fetch,
            sleep=lambda _s: None,
        )
        self.assertEqual(calls, ["HEAD", "GET", "HEAD", "GET", "HEAD", "GET"])
        self.assertEqual(st.kind, "unverifiable")
        self.assertEqual(st.reason, "forbidden")

    def test_403_then_200_on_retry_is_ok(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            if len(calls) <= 2:
                return MOD.RawResponse(403, None, "denied", "text/html")
            return MOD.RawResponse(200, None, "<html>ok</html>", "text/html")

        st = MOD.check_url("https://example.com/flaky", fetch, sleep=lambda _s: None)
        self.assertEqual(st.kind, "ok")

    def test_tls_failure_is_unverifiable_without_retry(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            raise urllib.error.URLError(ssl.SSLCertVerificationError("certificate verify failed"))

        st = MOD.check_url("https://example.com/bad-chain", fetch, sleep=lambda _s: None)
        self.assertEqual(st.kind, "unverifiable")
        self.assertEqual(st.reason, "tls")
        self.assertIsNone(st.http_status)
        self.assertEqual(calls, ["HEAD", "GET"])

    def test_head_pdf_skips_get(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            return MOD.RawResponse(200, None, "page not found", "application/pdf")

        st = MOD.check_url("https://example.com/file.pdf", fetch)
        self.assertEqual(calls, ["HEAD"])
        self.assertEqual(st.kind, "ok")

    def test_head_html_soft_404_reads_get_body(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            if method == "HEAD":
                return MOD.RawResponse(200, None, None, "text/html")
            return MOD.RawResponse(200, None, "<p>This page is no longer available.</p>", "text/html")

        st = MOD.check_url("https://example.com/gone-soft", fetch)
        self.assertEqual(calls, ["HEAD", "GET"])
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "soft_404")

    def test_transport_failure_retries_then_error(self):
        calls = []
        sleeps = []

        def fetch(url, method):
            calls.append(method)
            raise TimeoutError("timed out")

        st = MOD.check_url("https://example.com/slow", fetch, sleep=lambda s: sleeps.append(s))
        self.assertEqual(st.kind, "error")
        self.assertEqual(sleeps, [1, 2])
        self.assertEqual(calls, ["HEAD", "GET", "HEAD", "GET", "HEAD", "GET"])
        self.assertIn("timed out", st.detail)

    def test_http_500_is_dead_without_retry(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            return MOD.RawResponse(500, None, None, "text/html")

        st = MOD.check_url("https://example.com/boom", fetch)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "http")
        self.assertEqual(calls, ["HEAD"])

    def test_request_budget(self):
        self.assertEqual(MOD.UA, UA)
        self.assertEqual(MOD.TIMEOUT, 12)
        self.assertEqual(MOD.WORKERS, 4)
        self.assertEqual(MOD.RETRIES, 2)

    def test_same_host_does_not_overlap(self):
        state = {"active": 0, "max": 0}
        gate = threading.Lock()

        def fetch(url, method):
            with gate:
                state["active"] += 1
                state["max"] = max(state["max"], state["active"])
            time.sleep(0.15)
            with gate:
                state["active"] -= 1
            return MOD.RawResponse(200, None, None, "application/pdf")

        cites = tuple(
            MOD.Citation(
                "content/posts/a.mdx",
                f"https://yardandgarden.extension.iastate.edu/faq/{i}",
                i,
                "sourcefact",
            )
            for i in range(5)
        )
        MOD.check_citations(cites, fetch)
        self.assertEqual(state["max"], 1)
        self.assertGreaterEqual(MOD.WORKERS, 2)

    def test_join_report_splits_buckets(self):
        page = "content/posts/x.mdx"
        cites = (
            MOD.Citation(page, "https://a.example/dead", 10, "sourcefact"),
            MOD.Citation(page, "https://a.example/redir", 11, "sourcefact"),
            MOD.Citation(page, "https://a.example/ok", 12, "body"),
            MOD.Citation(page, "https://a.example/err", 13, "body"),
            MOD.Citation(page, "https://a.example/tls", 14, "sourcefact"),
            MOD.Citation("content/posts/clean.mdx", "https://a.example/ok2", 1, "body"),
        )
        statuses = {
            "https://a.example/dead": MOD.Dead(http_status=404, reason="http", detail="HTTP 404"),
            "https://a.example/redir": MOD.Redirected(http_status=301, location="https://b.example/"),
            "https://a.example/ok": MOD.Ok(http_status=200),
            "https://a.example/err": MOD.CheckError(detail="TimeoutError: timed out"),
            "https://a.example/tls": MOD.Unverifiable(reason="tls", detail="TLS SSLError: bad chain"),
            "https://a.example/ok2": MOD.Ok(http_status=200),
        }
        report = MOD.join_report(cites, statuses)
        self.assertEqual(report.unique_checked, 6)
        self.assertEqual(report.citation_count, 6)
        self.assertEqual(
            report.counts,
            {"ok": 2, "redirected": 1, "dead": 1, "unverifiable": 1, "error": 1},
        )
        self.assertEqual([p.page for p in report.pages], [page])
        md = MOD.render_markdown(report)
        for line in md.splitlines():
            if "https://a.example/err" in line:
                self.assertNotIn("dead", line.lower())
                self.assertIn("timed out", line)
            if "https://a.example/ok" in line:
                self.fail(line)
        sections = md.split("\n\n")
        unv = [b for b in sections if b.startswith("Unverifiable")]
        self.assertEqual(len(unv), 1)
        self.assertIn("https://a.example/tls", unv[0])
        dead_block = [b for b in sections if b.startswith("Dead:")][0]
        self.assertNotIn("https://a.example/tls", dead_block)
        data = json.loads(MOD.render_json(report))
        self.assertEqual(data["pages"][0]["dead"][0]["href"], "https://a.example/dead")
        self.assertEqual(data["pages"][0]["dead"][0]["status"]["kind"], "dead")
        self.assertEqual(data["pages"][0]["redirected"][0]["status"]["kind"], "redirected")
        self.assertEqual(data["pages"][0]["redirected"][0]["status"]["location"], "https://b.example/")
        self.assertEqual(data["pages"][0]["errors"][0]["href"], "https://a.example/err")
        self.assertEqual(data["pages"][0]["errors"][0]["status"]["kind"], "error")
        self.assertEqual(data["pages"][0]["errors"][0]["cite"], "body")
        self.assertEqual(data["pages"][0]["unverifiable"][0]["href"], "https://a.example/tls")
        self.assertEqual(data["pages"][0]["unverifiable"][0]["status"]["reason"], "tls")
        self.assertEqual(data["counts"]["unverifiable"], 1)
        self.assertEqual([d["href"] for d in data["pages"][0]["dead"]], ["https://a.example/dead"])


class CliTests(unittest.TestCase):
    def test_not_a_repo_exits_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(MOD.main([tmp]), 2)

    def test_usage_exits_2(self):
        with self.assertRaises(SystemExit) as ctx:
            MOD.main(["--not-a-flag"])
        self.assertEqual(ctx.exception.code, 2)

    def test_extract_only_prints_citations_without_fetch(self):
        def boom(*_a, **_k):
            raise AssertionError("fetch")

        orig = MOD.check_url
        MOD.check_url = boom
        try:
            with tempfile.TemporaryDirectory() as tmp:
                write_repo(
                    tmp,
                    "how-to-propagate-christmas-cactus.mdx",
                    "---\ntitle: c\n---\n\n([Solano County](" + UCANR + "): two joints)\n",
                )
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    code = MOD.main([tmp, "--extract-only", "--json"])
                self.assertEqual(code, 0)
                payload = json.loads(buf.getvalue())
                hrefs = [c["href"] for c in payload["citations"]]
                self.assertEqual(hrefs, [UCANR])
                self.assertEqual(payload["citations"][0]["kind"], "body")
        finally:
            MOD.check_url = orig

    def test_dead_links_exit_0(self):
        def fake_check(url, fetch=None, **kwargs):
            return MOD.Dead(http_status=404, reason="http", detail="HTTP 404")

        orig = MOD.check_url
        MOD.check_url = fake_check
        try:
            with tempfile.TemporaryDirectory() as tmp:
                write_repo(
                    tmp,
                    "a.mdx",
                    "---\ntitle: a\n---\n"
                    "<SourceFact label=\"x\"><a href=\"https://example.com/gone\">g</a></SourceFact>\n",
                )
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    code = MOD.main([tmp])
                self.assertEqual(code, 0)
                self.assertIn("https://example.com/gone", buf.getvalue())
        finally:
            MOD.check_url = orig


class _CookieRedirectHandler(BaseHTTPRequestHandler):
    """/locale sets a cookie and 307s to itself; with the cookie it answers 200.
    /loop always 307s to itself. /to-gone 307s to a 404. /moved 301s and /temp 302s
    to /final (200). /forbidden is a 403. /headers records request headers."""

    seen_headers: list = []

    def _send(self, body: bool) -> None:
        if self.path == "/locale":
            if "locale=en" in (self.headers.get("Cookie") or ""):
                self._reply(200, body, ctype="text/html")
            else:
                self._reply(307, body, location="/locale", cookie="locale=en; Path=/")
        elif self.path == "/loop":
            self._reply(307, body, location="/loop")
        elif self.path == "/to-gone":
            self._reply(307, body, location="/gone")
        elif self.path == "/moved":
            self._reply(301, body, location="/final")
        elif self.path == "/temp":
            self._reply(302, body, location="/final")
        elif self.path == "/final":
            self._reply(200, body, ctype="text/html")
        elif self.path == "/forbidden":
            self._reply(403, body, ctype="text/html")
        elif self.path == "/headers":
            type(self).seen_headers.append(dict(self.headers))
            self._reply(200, body, ctype="text/html")
        else:
            self._reply(404, body, ctype="text/html")

    def _reply(self, code, body, *, location=None, cookie=None, ctype=None):
        payload = b"<html><body>ok</body></html>" if code == 200 else b""
        self.send_response(code)
        if location:
            self.send_header("Location", location)
        if cookie:
            self.send_header("Set-Cookie", cookie)
        if ctype:
            self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        if body:
            self.wfile.write(payload)

    def do_HEAD(self):
        self._send(False)

    def do_GET(self):
        self._send(True)

    def log_message(self, *args):
        pass


class LiveCookieRedirectTests(unittest.TestCase):
    """Real urllib against a local server: cookie jar plus redirect following."""

    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), _CookieRedirectHandler)
        cls.base = f"http://127.0.0.1:{cls.server.server_address[1]}"
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def test_cookie_locale_307_lands_on_200(self):
        st = MOD.check_url(self.base + "/locale", sleep=lambda _s: None)
        self.assertEqual(st.kind, "ok", st)

    def test_without_cookie_jar_the_locale_307_never_lands(self):
        st = MOD.check_url(self.base + "/locale", MOD.default_fetch, sleep=lambda _s: None)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "redirect")

    def test_307_loop_is_dead(self):
        st = MOD.check_url(self.base + "/loop", sleep=lambda _s: None)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "redirect")
        self.assertEqual(st.http_status, 307)

    def test_307_to_404_is_dead(self):
        st = MOD.check_url(self.base + "/to-gone", sleep=lambda _s: None)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.http_status, 404)

    def test_302_then_200_passes(self):
        st = MOD.check_url(self.base + "/temp", sleep=lambda _s: None)
        self.assertEqual(st.kind, "ok", st)

    def test_301_then_200_passes_as_redirected_with_final_url(self):
        st = MOD.check_url(self.base + "/moved", sleep=lambda _s: None)
        self.assertEqual(st.kind, "redirected", st)
        self.assertEqual(st.location, self.base + "/final")

    def test_plain_404_is_dead(self):
        st = MOD.check_url(self.base + "/gone", sleep=lambda _s: None)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "http")
        self.assertEqual(st.http_status, 404)

    def test_403_is_unverifiable(self):
        st = MOD.check_url(self.base + "/forbidden", sleep=lambda _s: None)
        self.assertEqual(st.kind, "unverifiable")
        self.assertEqual(st.reason, "forbidden")
        self.assertEqual(st.http_status, 403)

    def test_sends_browser_headers(self):
        _CookieRedirectHandler.seen_headers.clear()
        st = MOD.check_url(self.base + "/headers", sleep=lambda _s: None)
        self.assertEqual(st.kind, "ok")
        h = _CookieRedirectHandler.seen_headers[-1]
        self.assertEqual(h["User-Agent"], UA)
        self.assertIn("text/html", h["Accept"])
        self.assertIn("en", h["Accept-Language"])


class _PlainTcpHandler(threading.Thread):
    """Accepts TCP and answers with plain HTTP bytes, so a TLS handshake fails."""

    def __init__(self):
        super().__init__(daemon=True)
        self.sock = socket.socket()
        self.sock.bind(("127.0.0.1", 0))
        self.sock.listen(8)
        self.port = self.sock.getsockname()[1]

    def run(self):
        while True:
            try:
                conn, _ = self.sock.accept()
            except OSError:
                return
            with conn:
                try:
                    conn.recv(1024)
                    conn.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: 0\r\n\r\n")
                except OSError:
                    pass


class LiveTlsTests(unittest.TestCase):
    """https:// against a plain-HTTP socket: a real handshake failure."""

    def test_tls_handshake_failure_is_unverifiable(self):
        srv = _PlainTcpHandler()
        srv.start()
        try:
            st = MOD.check_url(f"https://127.0.0.1:{srv.port}/page", sleep=lambda _s: None)
        finally:
            srv.sock.close()
        self.assertEqual(st.kind, "unverifiable", st)
        self.assertEqual(st.reason, "tls")
        self.assertNotEqual(st.kind, "dead")


if __name__ == "__main__":
    unittest.main()
