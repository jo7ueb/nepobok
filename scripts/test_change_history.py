# SPDX-License-Identifier: GPL-3.0-or-later
"""Exercise history collection against actual temporary Git repositories."""
import subprocess
import tempfile
import unittest
from pathlib import Path

from change_history import collect


class HistoryTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.git("init", "-b", "trunk")
        self.git("config", "user.name", "Test")
        self.git("config", "user.email", "test@example.invalid")

    def git(self, *args):
        return subprocess.check_output(["git", "-C", str(self.root), *args],
                                       stderr=subprocess.PIPE, text=True).strip()

    def write(self, path, text):
        file = self.root / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(text, encoding="utf-8")

    def commit(self, summary):
        self.git("add", "-A")
        self.git("commit", "-m", summary)
        return self.git("rev-parse", "HEAD")

    def test_timeline_external_data_updates_article(self):
        self.write("content/articles/timeline/index.md", "article")
        self.commit("Initial article")
        self.write("content/articles/timeline/events.yml", "- date: '2024'")
        updated = self.commit("Timeline event")
        events, active = collect(self.root, "trunk")
        self.assertEqual(events[0]["sha"], updated)
        self.assertEqual([r["action"] for r in active["timeline"]], ["modify", "add"])

    def test_same_id_filename_migration_preserves_history(self):
        old = "content/articles/example/index.md"
        new = "content/articles/example/example.md"
        self.write(old, "old article\n" * 30)
        initial = self.commit("Initial legacy article")
        self.git("mv", old, new)
        migrated = self.commit("Migrate source filename")
        events, active = collect(self.root, "trunk")
        self.assertEqual([r["sha"] for r in active["example"]], [migrated, initial])
        self.assertEqual([r["action"] for r in active["example"]], ["modify", "add"])
        self.assertEqual(set(active), {"example"})
        self.git("rm", new)
        self.write(old, "entirely different document\n" * 30)
        revised = self.commit("Rename and replace text (D+A)")
        events, active = collect(self.root, "trunk")
        self.assertEqual([r["sha"] for r in active["example"]], [revised, migrated, initial])
        self.assertEqual([r["action"] for r in active["example"]], ["modify", "modify", "add"])

    def test_reclassification_preserves_same_id_history(self):
        old = "content/articles/example/example.md"
        new = "content/articles/mathematics/optimization/example.md"
        self.write(old, "original article\n" * 30)
        initial = self.commit("Initial article")
        (self.root / new).parent.mkdir(parents=True)
        self.git("mv", old, new)
        moved = self.commit("Move article")
        events, active = collect(self.root, "trunk")
        self.assertEqual([r["sha"] for r in active["example"]], [moved, initial])
        self.assertEqual([r["action"] for r in active["example"]], ["modify", "add"])
        another = "content/articles/computer-science/algorithms/example.md"
        self.git("rm", new)
        self.write(another, "completely different text\n" * 30)
        rewritten = self.commit("Move and rewrite article")
        events, active = collect(self.root, "trunk")
        self.assertEqual([r["sha"] for r in active["example"]], [rewritten, moved, initial])
        self.assertEqual([r["action"] for r in active["example"]], ["modify", "modify", "add"])

    def test_mainline_rename_delete_and_unapproved_changes(self):
        old = "content/articles/old/index.md"
        new = "content/articles/new/new.md"
        self.write(old, "article\n" * 20)
        initial = self.commit("Initial article (#12)")
        self.write("content/articles/old/figures/chart.svg", "figure")
        self.write(old, "article\n" * 20 + "extra")
        updated = self.commit("Update article and figure")
        self.write("site/theme.scss", "theme")
        self.commit("Theme only")
        (self.root / new).parent.mkdir()
        self.git("mv", old, new)
        self.git("mv", "content/articles/old/figures", "content/articles/new/figures")
        renamed = self.commit("Rename")
        events, active = collect(self.root, "trunk")
        self.assertEqual([r["sha"] for r in events], [renamed, updated, initial])
        self.assertEqual([r["action"] for r in active["new"]], ["rename", "modify", "add"])
        self.assertEqual(events[-1]["pr"], "12")
        self.git("checkout", "-b", "feature")
        self.write(new, "unapproved")
        self.commit("Unapproved")
        self.assertEqual(collect(self.root, "trunk")[0], events)
        self.git("checkout", "trunk")
        self.git("merge", "--no-ff", "feature", "-m", "Merge pull request #13 from example/feature")
        merged = self.git("rev-parse", "HEAD")
        events, active = collect(self.root, "trunk")
        self.assertEqual(events[0]["sha"], merged)
        self.assertEqual(events[0]["pr"], "13")
        self.assertEqual(len(events), 4)
        self.git("rm", "-r", "content/articles/new")
        deleted = self.commit("Delete")
        events, active = collect(self.root, "trunk")
        self.assertEqual((events[0]["action"], events[0]["sha"]), ("delete", deleted))
        self.assertEqual(active, {})


if __name__ == "__main__":
    unittest.main()
