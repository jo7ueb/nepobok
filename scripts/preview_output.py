# SPDX-License-Identifier: GPL-3.0-or-later
"""Extract the stable PR preview URL from Wrangler's machine-readable output."""
import json
import re
import sys
from pathlib import Path


def preview_url(path: Path, pr: str) -> str:
    if not re.fullmatch(r"[1-9][0-9]*", pr):
        raise ValueError("Invalid PR number")
    name = f"pr-{pr}"
    pattern = re.compile(rf"https://{name}-nepobok-preview\.[a-z0-9-]+\.workers\.dev/?")
    records = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    matches = {
        url
        for record in records
        if record.get("type") == "preview"
        and record.get("version") == 1
        and record.get("worker_name") == "nepobok-preview"
        and record.get("preview_name") == name
        for url in record["preview_urls"]
        if isinstance(url, str) and pattern.fullmatch(url)
    }
    if len(matches) != 1:
        raise ValueError("Expected exactly one stable preview URL for the requested PR")
    return matches.pop()


if __name__ == "__main__":
    print(preview_url(Path(sys.argv[1]), sys.argv[2]))
