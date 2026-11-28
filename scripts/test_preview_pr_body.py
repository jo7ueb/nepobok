# SPDX-License-Identifier: GPL-3.0-or-later
import unittest

from preview_pr_body import END, START, update_body


class PreviewBodyTest(unittest.TestCase):
    def test_insert_preserves_body(self):
        body = "Closes #58\n\n## 成果\n- 内容\n\n"
        self.assertEqual(update_body(body, "URL"), START + "\nURL\n" + END + "\n\n" + body)

    def test_update_preserves_original(self):
        body = "Closes #58\r\n\r\n説明"
        self.assertEqual(update_body(update_body(body, "old URL"), "失敗"),
                         update_body(body, "失敗"))

    def test_empty_body(self):
        self.assertEqual(update_body("", "削除"), START + "\n削除\n" + END + "\n\n")

    def test_malformed_block(self):
        for body in (START, START + "\nold", "text\n" + END,
                     "text\n" + START + "\nold\n" + END):
            with self.subTest(body=body), self.assertRaises(ValueError):
                update_body(body, "URL")

    def test_duplicate_block(self):
        block = update_body("", "old")
        with self.assertRaises(ValueError):
            update_body(block + block, "new")

    def test_reject_markers_in_status(self):
        with self.assertRaises(ValueError):
            update_body("body", START)


if __name__ == "__main__":
    unittest.main()
