#!/usr/bin/env python3
import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCRIPT = HERE / "check-source-links.py"
FIXTURES = HERE / "fixtures" / "source-links"


def load_mod():
    spec = importlib.util.spec_from_file_location("check_source_links", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    sys.modules["check_source_links"] = mod
    spec.loader.exec_module(mod)
    return mod


MOD = load_mod()


def fixture(name: str) -> str:
    return (FIXTURES / name).read_text(encoding="utf-8")


class ExtractTests(unittest.TestCase):
    def test_typical_sourcefact(self):
        cites = MOD.extract_citations(fixture("typical-sourcefact.mdx"), "content/posts/typical.mdx")
        self.assertEqual([c.href for c in cites], [
            "https://yardandgarden.extension.iastate.edu/faq/example",
        ])
        self.assertEqual(cites[0].kind, "sourcefact")
        self.assertTrue(all(c.href.startswith("http") for c in cites))

    def test_multi_href_and_body_markdown(self):
        cites = MOD.extract_citations(fixture("multi-href-and-body.mdx"), "content/posts/multi.mdx")
        hrefs = {c.href for c in cites}
        self.assertEqual(hrefs, {
            "https://ask.ifas.ufl.edu/publication/ST165",
            "https://ask.ifas.ufl.edu/publication/EP238",
            "https://ucanr.edu/blog/under-solano-sun/article/pruning-holiday-cactus",
        })
        kinds = {c.href: c.kind for c in cites}
        self.assertEqual(kinds["https://ucanr.edu/blog/under-solano-sun/article/pruning-holiday-cactus"], "body")
        self.assertEqual(kinds["https://ask.ifas.ufl.edu/publication/ST165"], "sourcefact")

    def test_noise_skipped(self):
        cites = MOD.extract_citations(fixture("noise.mdx"), "content/posts/noise.mdx")
        hrefs = [c.href for c in cites]
        self.assertNotIn("https://example.com/in-a-fence", hrefs)
        self.assertNotIn("https://example.com/in-a-comment", hrefs)
        self.assertNotIn("/local-only", hrefs)
        self.assertNotIn("/also-local", hrefs)
        self.assertNotIn("mailto:x@example.com", hrefs)
        self.assertNotIn("#section", hrefs)
        self.assertIn("https://www.uaex.uada.edu/publications/PDF/FSA-2095.pdf", hrefs)
        self.assertIn("https://doi.org/10.3390/horticulturae9101122", hrefs)
        kinds = {c.href: c.kind for c in cites}
        self.assertEqual(kinds["https://www.uaex.uada.edu/publications/PDF/FSA-2095.pdf"], "body")
        self.assertEqual(kinds["https://doi.org/10.3390/horticulturae9101122"], "sourcefact")

    def test_first_occurrence_wins(self):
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


class ClassifyTests(unittest.TestCase):
    def test_ok_html(self):
        st = MOD.classify_response(200, None, "<html><title>Ok</title>", "text/html")
        self.assertEqual(st.kind, "ok")

    def test_redirect(self):
        st = MOD.classify_response(301, "https://new.example/page", None, None)
        self.assertEqual(st.kind, "redirected")
        self.assertEqual(st.location, "https://new.example/page")
        self.assertEqual(st.http_status, 301)

    def test_http_dead(self):
        st = MOD.classify_response(404, None, "missing", "text/html")
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "http")

    def test_blocked_403_is_error(self):
        st = MOD.classify_response(403, None, "denied", "text/html")
        self.assertEqual(st.kind, "error")
        self.assertIn("403", st.detail)

    def test_soft_404(self):
        st = MOD.classify_response(200, None, "<p>This page is no longer available.</p>", "text/html")
        self.assertEqual(st.kind, "dead")
        self.assertEqual(st.reason, "soft_404")

    def test_pdf_ignores_soft_phrase(self):
        st = MOD.classify_response(200, None, "page not found", "application/pdf")
        self.assertEqual(st.kind, "ok")


class CheckUrlTests(unittest.TestCase):
    def test_head_redirect_skips_get(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            return MOD.RawResponse(301, "https://new.example/x", None, None)

        st = MOD.check_url("https://old.example/x", fetch)
        self.assertEqual(st.kind, "redirected")
        self.assertEqual(calls, ["HEAD"])

    def test_relative_redirect_is_resolved(self):
        def fetch(url, method):
            return MOD.RawResponse(301, "/new-path", None, None)

        st = MOD.check_url("https://old.example/old-path", fetch)
        self.assertEqual(st.kind, "redirected")
        self.assertEqual(st.location, "https://old.example/new-path")

    def test_head_404_skips_get(self):
        calls = []

        def fetch(url, method):
            calls.append(method)
            return MOD.RawResponse(404, None, None, "text/html")

        st = MOD.check_url("https://old.example/missing", fetch)
        self.assertEqual(st.kind, "dead")
        self.assertEqual(calls, ["HEAD"])

    def test_head_405_falls_back_to_get(self):
        def fetch(url, method):
            if method == "HEAD":
                return MOD.RawResponse(405, None, None, None)
            return MOD.RawResponse(200, None, "<html>ok</html>", "text/html")

        st = MOD.check_url("https://old.example/get-only", fetch)
        self.assertEqual(st.kind, "ok")

    def test_join_report_splits_buckets(self):
        page = "content/posts/x.mdx"
        cites = (
            MOD.Citation(page, "https://a.example/dead", 10, "sourcefact"),
            MOD.Citation(page, "https://a.example/redir", 11, "sourcefact"),
            MOD.Citation(page, "https://a.example/ok", 12, "body"),
            MOD.Citation(page, "https://a.example/err", 13, "body"),
        )
        statuses = {
            "https://a.example/dead": MOD.Dead(http_status=404, reason="http", detail="HTTP 404"),
            "https://a.example/redir": MOD.Redirected(http_status=301, location="https://b.example/"),
            "https://a.example/ok": MOD.Ok(http_status=200),
            "https://a.example/err": MOD.CheckError(detail="timeout"),
        }
        report = MOD.join_report(cites, statuses)
        self.assertEqual(report.unique_checked, 4)
        self.assertEqual(len(report.pages), 1)
        md = MOD.render_markdown(report)
        self.assertIn("https://a.example/dead", md)
        self.assertIn("https://a.example/redir", md)
        self.assertIn("https://a.example/err", md)
        self.assertNotIn("https://a.example/ok", md)
        payload = MOD.render_json(report)
        self.assertIn('"kind": "dead"', payload)
        self.assertIn('"kind": "redirected"', payload)
        self.assertIn('"cite": "sourcefact"', payload)


class CliTests(unittest.TestCase):
    def test_not_a_repo_exits_2(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(MOD.main([tmp]), 2)


if __name__ == "__main__":
    unittest.main()
