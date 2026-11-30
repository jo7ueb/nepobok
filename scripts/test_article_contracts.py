# SPDX-License-Identifier: GPL-3.0-or-later
import unittest

from article_contracts import CONTRACTS, check_contract
from prepare_site import ROOT, article_ast, nodes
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
    def test_templates_match_contract(self):
        root = ROOT / "templates/articles"
        self.assertEqual({p.parent.name for p in root.glob("*/index.md")}, set(CONTRACTS))
        common = {"schema_version", "id", "title", "summary", "kind", "domains", "provenance"}
        for kind, (_, section, fields) in CONTRACTS.items():
            with self.subTest(kind=kind):
                meta, body = metadata(root / kind / "index.md")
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

    def test_legacy_is_temporary(self):
        meta = {"id": "old", "kind": "method", "schema_version": 1}
        check_contract(meta)
        with self.assertRaises(ValueError):
            check_contract(meta, strict=True)

    def test_wrong_section(self):
        meta = sample("concept")
        meta["method"] = {}
        with self.assertRaises(ValueError):
            check_contract(meta)
