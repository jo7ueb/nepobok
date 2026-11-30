# SPDX-License-Identifier: GPL-3.0-or-later
"""Validate the structured review contract and shared Markdown AST."""
import unittest

from prepare_site import REVIEW_FIELDS, article_ast, check_review, nodes, reviewed_work_markdown, reviewed_work_record


class ReviewTest(unittest.TestCase):
    def setUp(self):
        self.meta = {"id": "sample", "schema_version": 2, "kind": "work", "reviewed_works": ["example"],
                     "review": {key: "説明" for key, _ in REVIEW_FIELDS}}

    def test_required(self):
        with self.assertRaisesRegex(ValueError, "missing review"):
            check_review({"id": "sample", "kind": "work"})
        check_review({"id": "sample", "kind": "method"})

    def test_missing_extra_empty_and_type(self):
        for key, value in (("motivation", ""), ("motivation", "  "),
                           ("motivation", None), ("motivation", 1),
                           ("motivation", []), ("unknown", "説明")):
            with self.subTest(key=key, value=value):
                meta = {**self.meta, "review": {**self.meta["review"], key: value}}
                with self.assertRaises(ValueError):
                    check_review(meta)
        del self.meta["review"]["insight"]
        with self.assertRaises(ValueError):
            check_review(self.meta)

    def test_markdown_ast(self):
        self.meta["review"]["motivation"] = "**強調** [@example] $|x|$"
        self.meta["review"]["insight"] = "[関連](../other/index.md)\n\n次の段落"
        ast = article_ast(self.meta, "## 本文\n\n説明")
        types = {node.get("t") for node in nodes(ast)}
        self.assertTrue({"Table", "Cite", "Math", "Link", "Strong"} <= types)
        table = next(n for n in ast["blocks"] if n["t"] == "Table")
        rows = table["c"][4][0][3]
        self.assertEqual([row[1][0][4][0]["c"][0]["c"] for row in rows],
                         [label for _, label in REVIEW_FIELDS])
        self.assertEqual(len(rows[1][1][1][4]), 2)

    def test_duplicate_heading(self):
        with self.assertRaisesRegex(ValueError, "generated"):
            article_ast(self.meta, "## サマリー\n\n重複")

    def test_full_reviewed_work(self):
        record = {"id": "example", "author": [{"given": "Binghui", "family": "Li"},
                  {"given": "Yuanzhi", "family": "Li"}],
                  "issued": {"date-parts": [[2025]]}, "title": "Feature Learning",
                  "container-title": "ICLR", "URL": "https://example.org/paper"}
        display = reviewed_work_markdown(record)
        for expected in ("Binghui Li, Yuanzhi Li", "(2025)", "**Feature Learning**",
                         "ICLR", "[原著](<https://example.org/paper>)"):
            self.assertIn(expected, display)
        self.assertNotIn("[@example]", display)

    def test_reviewed_work_missing_optional_fields(self):
        self.assertEqual(reviewed_work_markdown({"title": "A Book", "publisher": "Press"}),
                         "**A Book** Press")
        self.assertNotIn("原著", reviewed_work_markdown({"title": "Unsafe",
                         "URL": "javascript:alert(1)"}))
        self.assertIn("https://doi.org/10.1234/example",
                      reviewed_work_markdown({"title": "Article", "DOI": "10.1234/example"}))

    def test_bibtex_official_title_case(self):
        raw = "@book{example,\n  title = {{Convex Optimization and {DNA}}},\n  year = {2004}\n}\n"
        record = reviewed_work_record(raw, "example")
        self.assertEqual(record["title"], "Convex Optimization and DNA")
        with self.assertRaisesRegex(ValueError, "double braces"):
            reviewed_work_record(raw.replace("{{Convex", "{Convex").replace("{DNA}}}", "{DNA}}"), "example")
        self.assertIn("https://example.org/p?a=1&b=2",
                      reviewed_work_markdown({"title": "Example", "URL": "https://example.org/p?a=1&b=2"}))
