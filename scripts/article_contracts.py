# SPDX-License-Identifier: GPL-3.0-or-later
"""Canonical ordered article-kind contracts; presentation and validation share these."""
import re
from datetime import date

# (display label, structured summary key, ordered field/label pairs)
CONTRACTS = {
    "concept": ("概念・原理", "concept", (
        ("definition", "定義"), ("significance", "重要性"), ("scope", "成立条件・適用範囲"))),
    "method": ("手法・技術", "method", (
        ("problem", "問題"), ("principle", "原理"), ("applicability", "適用条件"),
        ("limitations", "限界"))),
    "work": ("文献解説・研究成果", "review", (
        ("motivation", "モチベーション"), ("insight", "着想"), ("proposed_method", "提案手法"),
        ("validation", "実証"), ("findings", "発見"), ("limitations", "限界"))),
    "survey": ("総説", "survey", (
        ("question", "問い"), ("scope", "調査範囲"), ("organizing_principle", "体系化の軸"),
        ("synthesis", "統合的知見"), ("limitations", "限界"), ("open_questions", "未解決課題"))),
    "guide": ("実践・手順", "guide", (
        ("goal", "到達目標"), ("requirements", "前提条件"), ("verification", "確認方法"),
        ("cautions", "注意事項"))),
    "timeline": ("年表", "timeline", (
        ("scope", "対象・期間"), ("selection_criteria", "選定基準"), ("date_basis", "日付基準"))),
    "map": ("知識マップ", "map", (
        ("scope", "対象領域"), ("organizing_principle", "構造化方針"), ("reading_strategy", "読み進め方"))),
}
KINDS = {kind: contract[0] for kind, contract in CONTRACTS.items()}
REVIEW_FIELDS = CONTRACTS["work"][2]
CONTRACT_KEYS = {contract[1] for contract in CONTRACTS.values()}


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def check_fields(aid, key, values, fields):
    expected = {name for name, _ in fields}
    if not isinstance(values, dict) or set(values) != expected:
        raise ValueError(f"{aid}: {key} must contain exactly {', '.join(sorted(expected))}")
    for name in expected:
        if not nonempty(values[name]):
            raise ValueError(f"{aid}: {key}.{name} must be a nonempty Markdown string")


def check_review(meta):
    if "review" not in meta:
        if meta["kind"] == "work":
            raise ValueError(f"{meta['id']}: missing review")
        return
    check_fields(meta["id"], "review", meta["review"], REVIEW_FIELDS)


def check_date(value):
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]{4}(?:-[0-9]{2}(?:-[0-9]{2})?)?", value):
        raise ValueError("event date must be a quoted YYYY, YYYY-MM or YYYY-MM-DD")
    parts = list(map(int, value.split("-")))
    date(parts[0], parts[1] if len(parts) > 1 else 1, parts[2] if len(parts) > 2 else 1)


def check_events(aid, events):
    if not isinstance(events, list) or not events:
        raise ValueError(f"{aid}: events must be a nonempty sequence")
    for event in events:
        required = {"date", "title", "sources", "significance"}
        if not isinstance(event, dict) or not required <= set(event) <= required | {"area", "publication"}:
            raise ValueError(f"{aid}: invalid timeline event keys")
        check_date(event["date"])
        for key in set(event) - {"date", "sources"}:
            if not nonempty(event[key]):
                raise ValueError(f"{aid}: event.{key} must be a nonempty Markdown string")
        sources = event["sources"]
        if not isinstance(sources, list) or not sources or not all(nonempty(s) for s in sources):
            raise ValueError(f"{aid}: event.sources must be nonempty Markdown references")
        if len(set(sources)) != len(sources):
            raise ValueError(f"{aid}: duplicate event source")


def check_contract(meta, *, events=None, bibliography=None, strict=False):
    """Version 1 is temporary migration compatibility; version 2 opts into strict contracts."""
    aid, kind = meta["id"], meta["kind"]
    version = meta.get("schema_version", 1)
    if type(version) is not int or version not in (1, 2):
        raise ValueError(f"{aid}: schema_version")
    if kind not in CONTRACTS:
        raise ValueError(f"{aid}: invalid kind")
    check_review(meta)
    if version == 1:
        if strict:
            raise ValueError(f"{aid}: migration to schema_version 2 required")
        if kind in ("map", "timeline") or (CONTRACT_KEYS - {"review"}) & set(meta) or "reviewed_works" in meta or "events_file" in meta or "events" in meta:
            raise ValueError(f"{aid}: structured contract requires schema_version 2")
        return
    _, section, fields = CONTRACTS[kind]
    unexpected = (CONTRACT_KEYS - {section, "review"}) & set(meta)
    if unexpected:
        raise ValueError(f"{aid}: unexpected kind sections {sorted(unexpected)}")
    check_fields(aid, section, meta.get(section), fields)
    if kind == "work":
        keys = meta.get("reviewed_works")
        if not isinstance(keys, list) or not keys or not all(isinstance(k, str) and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", k) for k in keys) or len(set(keys)) != len(keys):
            raise ValueError(f"{aid}: reviewed_works must be unique BibTeX keys")
        if bibliography is not None and not set(keys) <= bibliography:
            raise ValueError(f"{aid}: unknown reviewed_works {sorted(set(keys) - bibliography)}")
    elif "reviewed_works" in meta:
        raise ValueError(f"{aid}: reviewed_works requires work")
    if kind == "timeline":
        if ("events" in meta) == ("events_file" in meta):
            raise ValueError(f"{aid}: exactly one of events or events_file required")
        if "events_file" in meta and meta["events_file"] != "events.yml":
            raise ValueError(f"{aid}: events_file must be events.yml")
        check_events(aid, meta["events"] if "events" in meta else events)
    elif "events" in meta or "events_file" in meta:
        raise ValueError(f"{aid}: events require timeline")
