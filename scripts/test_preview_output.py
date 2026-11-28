# SPDX-License-Identifier: GPL-3.0-or-later
import json
import tempfile
import unittest
from pathlib import Path

from preview_output import preview_url


class PreviewOutputTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path = Path(self.tmp.name) / "result.ndjson"
        self.url = "https://pr-57-nepobok-preview.example.workers.dev"
        self.record = {
            "type": "preview",
            "version": 1,
            "worker_name": "nepobok-preview",
            "preview_name": "pr-57",
            "preview_urls": [self.url],
            "deployment_urls": ["https://unique-nepobok-preview.example.workers.dev"],
        }

    def write(self, *records):
        self.path.write_text("\n".join(json.dumps(record) for record in records), encoding="utf-8")

    def test_valid(self):
        self.write({"type": "wrangler-session", "version": 1}, self.record)
        self.assertEqual(preview_url(self.path, "57"), self.url)

    def test_unrelated_records(self):
        self.write({"type": "deploy", "preview_urls": [self.url]}, self.record,
                   {**self.record, "preview_name": "pr-58"})
        self.assertEqual(preview_url(self.path, "57"), self.url)

    def test_missing_record(self):
        self.write({"type": "wrangler-session"})
        with self.assertRaises(ValueError):
            preview_url(self.path, "57")

    def test_reject_wrong_worker_name(self):
        self.write({**self.record, "worker_name": "nepobok"})
        with self.assertRaises(ValueError):
            preview_url(self.path, "57")

    def test_reject_noncanonical_urls(self):
        for url in ["https://pr-58-nepobok-preview.example.workers.dev",
                    self.url + ".evil.example", self.url + "/path",
                    self.url.replace("https:", "http:")]:
            with self.subTest(url=url):
                self.write({**self.record, "preview_urls": [url]})
                with self.assertRaises(ValueError):
                    preview_url(self.path, "57")

    def test_reject_ambiguous_urls(self):
        self.write(self.record, {**self.record, "preview_urls": [
            "https://pr-57-nepobok-preview.other.workers.dev"]})
        with self.assertRaises(ValueError):
            preview_url(self.path, "57")

    def test_reject_malformed_output(self):
        self.path.write_text("upload progress\n", encoding="utf-8")
        with self.assertRaises(ValueError):
            preview_url(self.path, "57")

    def test_reject_invalid_pr_number(self):
        self.write(self.record)
        with self.assertRaises(ValueError):
            preview_url(self.path, "../57")


if __name__ == "__main__":
    unittest.main()
