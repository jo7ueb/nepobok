# SPDX-License-Identifier: GPL-3.0-or-later
"""Validate the structured review contract and shared Markdown AST."""
import unittest

from prepare_site import REVIEW_FIELDS, article_ast, check_review, nodes, parse_fragments, reviewed_work_markdown, reviewed_work_record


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
        self.meta["review"]["insight"] = "[関連](../other/other.md)\n\n次の段落"
        ast = article_ast(self.meta, "## 本文\n\n説明")
        types = {node.get("t") for node in nodes(ast)}
        self.assertTrue({"Table", "Cite", "Math", "Link", "Strong"} <= types)
        table = next(n for n in ast["blocks"] if n["t"] == "Table")
        self.assertIn("nepobok-review-summary", table["c"][0][1])
        self.assertEqual(table["c"][4][0][1], 1)
        rows = table["c"][4][0][3]
        self.assertEqual([row[1][0][4][0]["c"][0]["c"] for row in rows],
                         [label for _, label in REVIEW_FIELDS])
        self.assertEqual(len(rows[1][1][1][4]), 2)

    def test_review_summary_scope_and_block_content(self):
        self.meta["review"]["validation"] = "- **条件**\n- 結果\n\n[原典](https://example.org/paper)"
        ast = article_ast(self.meta, "## 本文\n\n| 条件 | 結果 |\n|---|---|\n| A | B |")
        tables = [n for n in ast["blocks"] if n["t"] == "Table"]
        self.assertEqual(len(tables), 2)
        self.assertIn("nepobok-review-summary", tables[0]["c"][0][1])
        self.assertNotIn("nepobok-review-summary", tables[1]["c"][0][1])
        rows = tables[0]["c"][4][0][3]
        validation_blocks = rows[3][1][1][4]
        self.assertEqual([block["t"] for block in validation_blocks], ["BulletList", "Para"])
        self.assertEqual(len(validation_blocks[0]["c"]), 2)
        self.assertTrue(any(n.get("t") == "Link" for n in nodes(validation_blocks)))

    def test_duplicate_heading(self):
        with self.assertRaisesRegex(ValueError, "generated"):
            article_ast(self.meta, "## サマリー\n\n重複")

    def test_full_reviewed_work(self):
        record = {"id": "example", "author": [{"given": "Binghui", "family": "Li"},
                  {"given": "Yuanzhi", "family": "Li"}],
                  "issued": {"date-parts": [[2025]]}, "title": "Feature Learning",
                  "container-title": "ICLR", "URL": "https://example.org/paper"}
        display = reviewed_work_markdown(record)
        for expected in ("Binghui Li, Yuanzhi Li", "ICLR · 2025", "**Feature Learning**",
                         "ICLR", "[原著を読む](<https://example.org/paper>)"):
            self.assertIn(expected, display)
        self.assertNotIn("[@example]", display)
        blocks = parse_fragments([display])[0]
        self.assertEqual(len(blocks), 1)
        self.assertEqual(blocks[0]["t"], "Div")
        self.assertIn("nepobok-reviewed-work", blocks[0]["c"][0][1])
        types = {node.get("t") for node in nodes(blocks)}
        self.assertTrue({"Strong", "Span", "Link"} <= types)
        self.assertTrue({"BulletList", "OrderedList"}.isdisjoint(types))
        for cls in ("nepobok-work-label", "nepobok-work-title", "nepobok-work-authors", "nepobok-work-venue", "nepobok-work-link"):
            self.assertIn(cls, display)
        self.assertLess(display.index("Feature Learning"), display.index("Binghui Li"))

    def test_reviewed_work_missing_optional_fields(self):
        display = reviewed_work_markdown({"title": "A Book", "publisher": "Press"})
        self.assertIn("[**A Book**]{.nepobok-work-title}", display)
        self.assertIn("[Press]{.nepobok-work-venue}", display)
        self.assertNotIn("nepobok-work-authors", display)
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
