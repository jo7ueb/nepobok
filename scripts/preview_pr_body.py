# SPDX-License-Identifier: GPL-3.0-or-later
"""Maintain a bounded preview status at the beginning of a GitHub PR body."""
import json
import os
import sys
from pathlib import Path

START = "<!-- nepobok-preview-body:start -->"
END = "<!-- nepobok-preview-body:end -->"


def update_body(original: str, status: str) -> str:
    if START in status or END in status:
        raise ValueError("Unexpected markers in status")
    if original.startswith(START + "\n"):
        boundary = original.find("\n" + END + "\n\n", len(START))
        if boundary < 0:
            raise ValueError("Malformed preview block; refusing to overwrite PR body")
        original = original[boundary + len("\n" + END + "\n\n"):]
    if START in original or END in original:
        raise ValueError("Unexpected preview markers; refusing to overwrite PR body")
    return START + "\n" + status + "\n" + END + "\n\n" + original


if __name__ == "__main__":
    original = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")).get("body") or ""
    Path(sys.argv[2]).write_text(update_body(original, os.environ["PREVIEW_STATUS"]), encoding="utf-8")
