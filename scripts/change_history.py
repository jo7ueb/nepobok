# SPDX-License-Identifier: GPL-3.0-or-later
"""Collect content changes on the approved mainline, not on feature branches."""
import re
import subprocess
from datetime import datetime, timedelta, timezone

ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
JST = timezone(timedelta(hours=9))


def git(root, *args, check=True):
    return subprocess.run(["git", "-C", str(root), *args], check=check,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                          text=True, encoding="utf-8")


def approved_ref(root, branch):
    if git(root, "rev-parse", "--is-shallow-repository").stdout.strip() == "true":
        raise ValueError("Change history requires a full Git checkout (fetch-depth: 0)")
    current = git(root, "symbolic-ref", "--short", "-q", "HEAD", check=False)
    if current.stdout.strip() == branch:
        return "HEAD"
    for ref in (f"refs/remotes/origin/{branch}", f"refs/heads/{branch}"):
        if git(root, "rev-parse", "--verify", ref, check=False).returncode == 0:
            return git(root, "merge-base", "HEAD", ref).stdout.strip()
    raise ValueError(f"Approved branch {branch} not available for history generation")


def article_path(path):
    prefix = "content/articles/"
    if not path.startswith(prefix):
        return None, None
    parts = path[len(prefix):].split("/")
    if len(parts) < 2:
        return None, None
    if "figures" in parts:
        i = parts.index("figures")
        if i < 1 or i == len(parts) - 1:
            return None, None
        aid, relative = parts[i - 1], "/".join(parts[i:])
    elif parts[-1] == "events.yml":
        aid, relative = parts[-2], parts[-1]
    elif parts[-1].endswith(".md"):
        relative = parts[-1]
        aid = parts[-2] if relative == "index.md" else relative[:-3]
    else:
        return None, None
    return (aid, relative) if ID.fullmatch(aid) else (None, None)


def is_article_document(aid, relative):
    return aid is not None and relative in ("index.md", f"{aid}.md")


def changes(root, sha, parent):
    args = ["diff-tree", "--no-commit-id", "-r", "-M", "--name-status", "-z"]
    raw = git(root, *args, *([parent, sha] if parent else ["--root", sha])).stdout
    fields = iter(raw.rstrip("\0").split("\0") if raw else [])
    records = []
    for status in fields:
        old = next(fields)
        new = next(fields) if status.startswith(("R", "C")) else old
        records.append((status, old, new))
    # Git may report a heavily edited same-ID filename migration as D+A.
    # Pair only distinct document paths of the same ID, not unrelated assets.
    added, deleted = {}, {}
    for status, old, new in records:
        aid, relative = article_path(new)
        if is_article_document(aid, relative):
            if status == "A":
                added[aid] = new
            elif status == "D":
                deleted[aid] = old
    migrated = {aid for aid in added.keys() & deleted.keys() if added[aid] != deleted[aid]}
    result = {aid: ("modify", None) for aid in migrated}
    for status, old, new in records:
        a, ap = article_path(old)
        b, bp = article_path(new)
        if status in ("A", "D") and b in migrated and is_article_document(b, bp):
            continue
        if status.startswith("R") and a and b and a != b and is_article_document(a, ap) and is_article_document(b, bp):
            result[b] = ("rename", a)
            continue
        if status.startswith("R") and a != b and a:
            result.setdefault(a, ("delete" if is_article_document(a, ap) else "modify", None))
        if not b:
            continue
        action = {"A": "add", "D": "delete"}.get(status[0], "modify") if is_article_document(b, bp) else "modify"
        if b not in result or (result[b][0] == "modify" and action != "modify"):
            result[b] = (action, None)
    # Moving the article document also moves its figures; do not emit a second
    # modification for the now-absent old article.
    for action, previous in list(result.values()):
        if action == "rename" and result.get(previous) == ("modify", None):
            result.pop(previous)
    return result


def collect(root, branch):
    ref = approved_ref(root, branch)
    log = git(root, "log", "--first-parent", "--reverse",
              "--format=%H%x09%cI%x09%s", ref).stdout
    events, active = [], {}
    parent = None
    for line in log.splitlines():
        sha, stamp, subject = line.split("\t", 2)
        date = datetime.fromisoformat(stamp).astimezone(JST).date().isoformat()
        pr = re.search(r"^Merge pull request #(\d+)\b|\(#(\d+)\)$", subject)
        for aid, (action, previous) in sorted(changes(root, sha, parent).items()):
            if action == "rename":
                history = active.pop(previous, [])
                active[aid] = history
            elif action == "add":
                active[aid] = []
            history = active.setdefault(aid, [])
            event = {"id": aid, "action": action, "previous": previous,
                     "date": date, "sha": sha, "summary": subject,
                     "pr": next((g for g in pr.groups() if g), None) if pr else None}
            history.append(event)
            events.append(event)
            if action == "delete":
                active.pop(aid, None)
        parent = sha
    return list(reversed(events)), {aid: list(reversed(rows)) for aid, rows in active.items()}
