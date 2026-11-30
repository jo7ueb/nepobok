# SPDX-License-Identifier: GPL-3.0-or-later
import unittest

from article_contracts import CONTRACTS, check_contract, check_events
from prepare_site import article_ast, nodes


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
