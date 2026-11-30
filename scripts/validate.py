# SPDX-License-Identifier: GPL-3.0-or-later
"""Validate canonical articles and rendered local links without network access."""
import argparse
import json
import re
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

import yaml

from prepare_site import ROOT, FIXTURE, ID, KINDS, nodes, pandoc, article_ast, article_events, navigation_maps, article_files
from article_contracts import check_contract


def require(condition, message):
    if not condition:
        raise ValueError(message)


def string(value):
    return isinstance(value, str) and bool(value.strip())


def strings(value):
    return isinstance(value, list) and all(map(string, value)) and len(value) == len(set(value))


class UniqueLoader(yaml.SafeLoader):
    pass


def mapping(loader, node):
    result = {}
    for key, value in node.value:
        k = loader.construct_object(key)
        require(k not in result, f"Duplicate YAML key: {k}")
        result[k] = loader.construct_object(value)
    return result


UniqueLoader.add_constructor(yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG, mapping)


def load(text):
    return yaml.load(text, Loader=UniqueLoader)


def read_mapping(path):
    obj = load(path.read_text(encoding="utf-8")) if path.exists() else {}
    require(isinstance(obj, dict), f"{path}: expected mapping")
    return obj


def metadata(path):
    text = path.read_text(encoding="utf-8")
    parts = re.split(r"^---[ \t]*$", text, maxsplit=2, flags=re.M)
    require(len(parts) == 3 and not parts[0], f"{path}: invalid front matter")
    m = load(parts[1])
    require(isinstance(m, dict), f"{path}: metadata must be a mapping")
    return m, parts[2]


def check_meta(m, aid, taxonomy):
    require(type(m.get("schema_version")) is int and m["schema_version"] == 2, f"{aid}: schema_version")
    require(m.get("id") == aid and ID.fullmatch(aid), f"{aid}: invalid id")
    require(all(string(m.get(k)) for k in ("title", "summary")), f"{aid}: missing title/summary")
    require(m.get("kind") in KINDS, f"{aid}: invalid kind")
    domains = m.get("domains")
    require(strings(domains) and domains and all(d in taxonomy for d in domains), f"{aid}: invalid domains")
    for k in ("aliases", "tags", "prerequisites"):
        require(strings(m.get(k, [])), f"{aid}: invalid {k}")
    p = m.get("provenance")
    require(isinstance(p, dict), f"{aid}: missing provenance")
    initial, human, ai = (p.get(k) for k in ("initial_creation", "human_contribution", "ai_contributors"))
    require(initial in ("human", "ai", "collaborative") and type(human) is bool and isinstance(ai, list),
            f"{aid}: invalid provenance")
    require(initial not in ("human", "collaborative") or human, f"{aid}: inconsistent human provenance")
    require(initial not in ("ai", "collaborative") or ai, f"{aid}: inconsistent AI provenance")
    seen = set()
    for a in ai:
        require(isinstance(a, dict) and string(a.get("tool")) and "model" in a and
                (a["model"] is None or string(a["model"])), f"{aid}: invalid AI contributor")
        pair = (a["tool"], a["model"])
        require(pair not in seen, f"{aid}: duplicate AI contributor")
        seen.add(pair)


def check_cycles(graph):
    active, done = set(), set()

    def visit(a):
        require(a not in active, f"Prerequisite cycle involving {a}")
        if a in done:
            return
        active.add(a)
        for b in graph[a]:
            require(b in graph, f"{a}: unknown prerequisite {b}")
            visit(b)
        active.remove(a)
        done.add(a)

    for a in graph:
        visit(a)


def bibliography(root):
    keys, identifiers = set(), {}
    for path in sorted((root / "references").glob("*.bib")):
        key = path.stem
        require(ID.fullmatch(key), f"{path}: invalid reference key")
        raw = path.read_text(encoding="utf-8")
        require(not re.search(r"(?im)^\s*@string\s*[{(]|\bcrossref\s*=", raw),
                f"{path}: cross-file bibliography dependency")
        records = json.loads(pandoc(["-f", "bibtex", "-t", "csljson"], raw))
        require(len(records) == 1 and records[0].get("id") == key, f"{path}: expected one entry matching filename")
        require(key not in keys, f"{path}: duplicate key")
        keys.add(key)
        record = records[0]
        # Pandoc normalizes DOI; arXiv may be represented as URL or eprint.
        doi = str(record.get("DOI", "")).lower().removeprefix("https://doi.org/")
        arxiv = re.search(r"(?i)arxiv\.org/(?:abs|pdf)/([\w./-]+)", str(record.get("URL", "")))
        eprint = re.search(r"(?im)\beprint\s*=\s*[{\"]?([\w./-]+)", raw)
        arxiv_prefix = re.search(r"(?im)\barchiveprefix\s*=\s*[{\"]?arxiv", raw)
        arxiv_id = arxiv.group(1) if arxiv else eprint.group(1) if eprint and arxiv_prefix else ""
        for category, value in (("doi", doi), ("arxiv", arxiv_id)):
            if value:
                identifier = category, value.lower().removesuffix(".pdf")
                require(identifier not in identifiers, f"{path}: duplicate identifier in {identifiers.get(identifier)}")
                identifiers[identifier] = key
    return keys


def source(root):
    taxonomy = read_mapping(root / "content/taxonomy.yml")
    for key, obj in taxonomy.items():
        require(isinstance(key, str) and all(ID.fullmatch(x) for x in key.split("/")) and
                isinstance(obj, dict) and string(obj.get("title")), f"Invalid taxonomy: {key}")
        require("/" not in key or key.rsplit("/", 1)[0] in taxonomy, f"Missing taxonomy parent: {key}")
    keys = bibliography(root)
    maps = navigation_maps(root)
    graph = {}
    prepared = {}
    article_root = root / "content/articles"
    for path in article_files(article_root):
        aid = path.parent.name
        m, body = metadata(path)
        check_meta(m, aid, taxonomy)
        graph[aid] = m.get("prerequisites", [])
        events = article_events(m, path)
        check_contract(m, events=events, bibliography=keys)
        ast = article_ast(m, body, events=events,
                          map_topics=maps.get(aid) if m['kind'] == 'map' else None)
        prepared[aid] = (m, path, ast)
        for node in nodes(ast):
            if node.get("t") == "Cite":
                for cite in node["c"][0]:
                    require(cite["citationId"] in keys, f"{aid}: unknown citation {cite['citationId']}")
            elif node.get("t") in ("Link", "Image"):
                url = urlsplit(node["c"][2][0])
                if not url.scheme and not url.netloc and url.path and not url.path.startswith("/"):
                    dest = (path.parent / unquote(url.path)).resolve()
                    require(dest.is_relative_to(root.resolve()) and dest.exists(), f"{aid}: broken local link {url.path}")
    check_cycles(graph)
    redirects = read_mapping(root / "content/redirects.yml")
    for old, new in redirects.items():
        require(isinstance(old, str) and ID.fullmatch(old) and old not in graph and
                isinstance(new, str) and new in graph, f"Invalid redirect: {old} -> {new}")
    print(f"Validated {len(graph)} articles, {len(keys)} references: {root.name}", flush=True)
    return prepared


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.links, self.ids = [], set()
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "a" and a.get("name"):
            self.ids.add(a["name"])
        key = {"a": "href", "img": "src", "script": "src", "link": "href"}.get(tag)
        if key and a.get(key):
            self.links.append(a[key])


def rendered(root):
    require((root / "index.html").is_file(), f"Missing rendered home: {root}")
    pages = {p.resolve(): Page(p) for p in root.rglob("*.html")}
    for path, page in pages.items():
        for link in page.links:
            url = urlsplit(link)
            if url.scheme or url.netloc:
                continue
            if not url.path:
                dest = path
            elif url.path.startswith("/"):
                dest = (root / unquote(url.path).lstrip("/")).resolve()
            else:
                dest = (path.parent / unquote(url.path)).resolve()
            require(dest.is_relative_to(root.resolve()), f"{path}: link escapes site: {link}")
            if dest.is_dir():
                dest = dest / "index.html"
            require(dest.is_file(), f"{path}: missing local target {link}")
            if url.fragment and dest in pages:
                require(unquote(url.fragment) in pages[dest].ids, f"{path}: missing anchor {link}")
    print(f"Validated links in {len(pages)} HTML pages: {root}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("source", "rendered"))
    args = parser.parse_args()
    if args.mode == "source":
        for root in (FIXTURE, ROOT):
            source(root)
    else:
        for root in (ROOT / "build/fixture/_site", ROOT / "build/site/_site"):
            rendered(root.resolve())


if __name__ == "__main__":
    main()
