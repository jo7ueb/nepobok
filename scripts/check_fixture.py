# SPDX-License-Identifier: GPL-3.0-or-later
"""Smoke checks for the rendered fixture; browser search quality is a separate test."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

import yaml

from prepare_site import ROOT, FIXTURE, resolve_link

SITE = Path(__file__).resolve().parents[1] / "build/fixture/_site"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links, self.images, self.ids, self.classes, self.tags = [], [], set(), set(), set()
        self.raw = path.read_text(encoding="utf-8")
        self.feed(self.raw)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.add(tag)
        if a.get("id"):
            self.ids.add(a["id"])
        self.classes.update(a.get("class", "").split())
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "img" and a.get("src"):
            self.images.append(a["src"])


def page(path):
    return Page(SITE / path)


def has_link(path, target):
    def normalized(url):
        p = urlsplit(url)
        if p.scheme or p.netloc:
            return ""
        return p.path.removesuffix("index.html") + ("#" + p.fragment if p.fragment else "")
    return any(normalized(urljoin("/" + path, href)) == target for href in page(path).links)


def require(condition, message):
    if not condition:
        raise AssertionError(message)
    print("PASS", message)


def main():
    g = "knowledge/gradient-descent/index.html"
    d = "knowledge/derivative/index.html"
    gp, dp = page(g), page(d)
    require("definition" in dp.ids, "stable section anchor")
    require(has_link(g, "/knowledge/derivative/#definition"), "article link and anchor")
    require(has_link(d, "/knowledge/gradient-descent/"), "reverse link")
    website = yaml.safe_load((ROOT / "site/_quarto.yml").read_text(encoding="utf-8"))["website"]
    repo, branch = website["repo-url"], website["repo-branch"]
    expected = f"{repo}/blob/{branch}/docs/examples/architecture-fixture/README.md"
    require(expected in gp.links, "repository document resolved without copying")
    article = FIXTURE / "content/articles/gradient-descent/index.md"
    target, aid = resolve_link("../../../README.md#example", article, FIXTURE,
                               "https://example.org/other/repository", "other-branch")
    require(target == "https://example.org/other/repository/blob/other-branch/docs/examples/architecture-fixture/README.md#example"
            and aid is None, "repository relocation preserves source and fragment")
    target, aid = resolve_link("../derivative/index.md#definition", article, FIXTURE,
                               "https://example.org/other/repository", "other-branch")
    require(target == "../derivative/index.qmd#definition" and aid == "derivative",
            "article URL independent of repository host")
    target, aid = resolve_link("figures/descent.svg", article, FIXTURE, repo, branch, image=True)
    require(target == "../gradient-descent/figures/descent.svg" and aid is None,
            "figure resolved within published assets")
    try:
        resolve_link("missing.md", article, FIXTURE, repo, branch)
    except ValueError:
        pass
    else:
        raise AssertionError("missing source link was accepted")
    for domain in ("mathematics", "mathematics/optimization",
                   "artificial-intelligence", "artificial-intelligence/learning"):
        require(has_link(f"domains/{domain}/index.html", "/knowledge/gradient-descent/"),
                "domain membership: " + domain)
    require(has_link("kinds/method/index.html", "/knowledge/gradient-descent/"), "kind index")
    home = page("index.html")
    require("最適化を理解する" in home.raw and "勾配法を学ぶ" in home.raw,
            "curated knowledge entry")
    require(has_link("index.html", "/knowledge/gradient-descent/"), "curated article on home")
    require(has_link("index.html", "/knowledge/derivative/"), "unlisted article on home")
    require("未登録のテーマ" not in home.raw and "未登録の体系" not in home.raw,
            "empty curated entries omitted")
    require(has_link("index.html", "/articles/"), "all articles entry")
    require(not has_link("index.html", "/domains/") and not has_link("index.html", "/kinds/"),
            "taxonomy is not primary navigation")
    for aid in ("gradient-descent", "derivative"):
        require(has_link("articles/index.html", f"/knowledge/{aid}/"), "all articles: " + aid)
    require(has_link("articles/index.html", "/domains/") and
            has_link("articles/index.html", "/kinds/"), "secondary browse indexes")
    require(not has_link("domains/index.html", "/domains/education/"), "empty domain omitted")
    require(not has_link("kinds/index.html", "/kinds/work/"), "empty kind omitted")
    require((SITE / "domains/education/index.html").is_file() and
            (SITE / "kinds/work/index.html").is_file(), "existing index URLs retained")
    require("table" in gp.tags, "table")
    require("math" in gp.classes and {"inline", "display"} <= gp.classes, "math markup")
    require(any("descent.svg" in x for x in gp.images), "figure link")
    require((SITE / "knowledge/gradient-descent/figures/descent.svg").is_file(), "figure asset")
    require("ref-boyd2004convex" in gp.ids, "resolved bibliography")
    require("ref-boyd2004convex" not in dp.ids, "uncited article has no unrelated reference")
    require(all(x in gp.raw for x in ("初稿", "執筆・編集", "ChatGPT", "GPT-6.2")), "provenance")
    old = page("knowledge/steepest-gradient-example/index.html")
    require("gradient-descent" in old.raw, "redirect document")
    index = json.loads((SITE / "search.json").read_text(encoding="utf-8"))
    records = [x for x in index if "knowledge/gradient-descent/" in x.get("href", "")]
    require(bool(records), "article indexed")
    text = json.dumps(records, ensure_ascii=False)
    for term in ("勾配降下法", "目的関数", "GD", "gradient descent", "数値最適化",
                 "eta", "boyd2004convex"):
        require(term in text, "indexed term: " + term)
    require("検証用" in gp.raw, "fixture labeled")
    print("Fixture HTML and index checks complete; actual search UI and mobile layout remain manual.")


if __name__ == "__main__":
    main()
