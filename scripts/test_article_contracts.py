# SPDX-License-Identifier: GPL-3.0-or-later
import unittest
import tempfile
from pathlib import Path

from article_contracts import CONTRACTS, check_contract
from prepare_site import ROOT, article_ast, nodes, parse_fragments, article_files
from validate import metadata, check_meta, load


def sample(kind):
    _, section, fields = CONTRACTS[kind]
    meta = {"id": "example", "schema_version": 2, "kind": kind,
            section: {key: "**説明**" for key, _ in fields}}
    if kind == "work":
        meta["reviewed_works"] = ["example2026"]
    if kind == "timeline":
        meta["events"] = [{"date": "2024", "title": "出来事",
                           "sources": ["[@example2026]"], "significance": "意義"}]
    return meta


class ContractTest(unittest.TestCase):
    def test_article_source_filename(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            folder = root / "mathematics" / "optimization"
            folder.mkdir(parents=True)
            named = folder / "example.md"
            legacy = folder / "index.md"
            legacy.touch()
            with self.assertRaises(ValueError):
                article_files(root)
            legacy.rename(named)
            self.assertEqual(article_files(root), [named])
            other = root / "computer-science"
            other.mkdir()
            duplicate = other / named.name
            duplicate.touch()
            with self.assertRaisesRegex(ValueError, "duplicate"):
                article_files(root)
            duplicate.unlink()
            bundle = folder / "illustrated"
            bundle.mkdir()
            article = bundle / "illustrated.md"
            article.touch()
            with self.assertRaisesRegex(ValueError, "Unnecessary"):
                article_files(root)
            figures = bundle / "figures"
            figures.mkdir()
            (figures / "diagram.svg").touch()
            self.assertEqual(article_files(root), sorted([named, article]))
            (root / "stray.md").touch()
            with self.assertRaises(ValueError):
                article_files(root)

    def test_templates_match_contract(self):
        root = ROOT / "templates/articles"
        paths = {kind: root / ("timeline/timeline.md" if kind == "timeline" else f"{kind}.md")
                 for kind in CONTRACTS}
        self.assertEqual(set(root.rglob("*.md")) - {root / "README.md"}, set(paths.values()))
        common = {"schema_version", "id", "title", "summary", "kind", "domains", "provenance"}
        for kind, (_, section, fields) in CONTRACTS.items():
            with self.subTest(kind=kind):
                meta, body = metadata(paths[kind])
                extra = {"reviewed_works"} if kind == "work" else {"events_file"} if kind == "timeline" else set()
                self.assertEqual(set(meta), common | {section} | extra)
                self.assertEqual(meta["schema_version"], 2)
                self.assertEqual(meta["kind"], kind)
                self.assertEqual(list(meta[section]), [key for key, _ in fields])
                self.assertTrue(all(isinstance(v, str) for v in meta[section].values()))
                self.assertEqual(set(meta["provenance"]), {"initial_creation", "human_contribution", "ai_contributors"})
                # Blank templates must not masquerade as complete articles.
                with self.assertRaises(ValueError):
                    check_meta(meta, "example", {"mathematics": {"title": "数学"}})
                meta.update(id="example", title="例", summary="例", domains=["mathematics"],
                            provenance={"initial_creation": "human", "human_contribution": True, "ai_contributors": []})
                meta[section] = {key: "説明" for key, _ in fields}
                events = None
                if kind == "work":
                    meta["reviewed_works"] = ["example2026"]
                if kind == "timeline":
                    self.assertEqual(meta["events_file"], "events.yml")
                    events = load((root / kind / "events.yml").read_text(encoding="utf-8"))
                    self.assertEqual(len(events), 1)
                    self.assertEqual(set(events[0]), {"date", "title", "sources", "significance"})
                    events[0].update(date="2024", title="例", sources=["[@example2026]"], significance="意義")
                check_meta(meta, "example", {"mathematics": {"title": "数学"}})
                check_contract(meta, events=events, bibliography={"example2026"}, strict=True)
                article_ast(meta, body, events=events)

    def test_all_kinds(self):
        for kind, (_, section, fields) in CONTRACTS.items():
            with self.subTest(kind=kind):
                meta = sample(kind)
                check_contract(meta, bibliography={"example2026"}, strict=True)
                ast = article_ast(meta, "## 本文\n\n説明")
                self.assertTrue(any(n.get("t") == "Table" for n in nodes(ast)))
                for key, _ in fields:
                    bad = sample(kind)
                    del bad[section][key]
                    with self.assertRaises(ValueError):
                        check_contract(bad)

    def test_dates_and_sources(self):
        meta = sample("timeline")
        for bad in ("2024-02-30", "2024-13", 2024, "2024-2"):
            meta["events"][0]["date"] = bad
            with self.assertRaises(ValueError):
                check_contract(meta)
        meta = sample("timeline")
        meta["events"][0]["sources"] = []
        with self.assertRaises(ValueError):
            check_contract(meta)

    def test_review_keys(self):
        with self.assertRaises(ValueError):
            check_contract(sample("work"), bibliography=set())

    def test_legacy_rejected(self):
        meta = {"id": "old", "kind": "method", "schema_version": 1}
        with self.assertRaises(ValueError):
            check_contract(meta)

    def test_map_generated_topics(self):
        meta = sample("map")
        topics = [({"code": "A1", "title": "最適化", "description": "説明"},
                   [("gradient-descent", "勾配降下法", "../../mathematics/optimization/gradient-descent/gradient-descent.md")])]
        ast = article_ast(meta, "## 領域別の知識体系\n\n概要\n\n## 読み進め方\n\n説明",
                          map_topics=topics)
        self.assertTrue(any(n.get("t") == "Link" and n["c"][2][0] == "../../mathematics/optimization/gradient-descent/gradient-descent.md"
                            for n in nodes(ast)))
        with self.assertRaisesRegex(ValueError, "generated"):
            article_ast(meta, "## 領域別の知識体系\n\n### A1 最適化", map_topics=topics)

    def test_timeline_generated_date_order(self):
        meta = sample("timeline")
        meta["events"].append({"date": "2020-02", "title": "初期の出来事",
                               "sources": ["[@example2026]"], "significance": "意義"})
        ast = article_ast(meta, "## 本文\n\n説明")
        tables = [n for n in ast["blocks"] if n["t"] == "Table"]
        rows = tables[-1]["c"][4][0][3]
        self.assertEqual([row[1][0][4][0]["c"][0]["c"] for row in rows], ["2020-02", "2024"])

    def test_fragment_batch_preserves_blocks(self):
        blocks = parse_fragments(["**強調** [@example2026] $|x|$", "第一段落\n\n第二段落",
                                 "::: {.example}\n\n内容\n\n:::", "```python\nx = 1\n```"])
        self.assertEqual(len(blocks), 4)
        self.assertEqual(len(blocks[1]), 2)
        self.assertTrue({"Strong", "Cite", "Math", "Div", "CodeBlock"} <=
                        {n.get("t") for n in nodes(blocks)})

    def test_wrong_section(self):
        meta = sample("concept")
        meta["method"] = {}
        with self.assertRaises(ValueError):
            check_contract(meta)
