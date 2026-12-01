# SPDX-License-Identifier: GPL-3.0-or-later
"""Smoke checks for the rendered fixture; browser search quality is a separate test."""
import json
import re
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import parse_qs, urljoin, urlsplit

import yaml

from prepare_site import ROOT, FIXTURE, resolve_link, read_credits, stage_credits, dump_yaml, stage_history, article_history, tag_id, article_classification, article_feedback_url

SITE = Path(__file__).resolve().parents[1] / "build/fixture/_site"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links, self.images, self.ids, self.classes, self.tags = [], [], set(), set(), set()
        self.search_blocks = []
        self.text_parts = []
        self.graph = None
        self.scripts = []
        self.raw = path.read_text(encoding="utf-8")
        self.feed(self.raw)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.add(tag)
        if a.get("id") == "knowledge-graph":
            self.graph = json.loads(a["data-graph"])
            self.graph_hidden = "hidden" in a
        if tag == "script" and a.get("src"):
            self.scripts.append(a["src"])
        if "quarto-include-in-search-index" in a.get("class", "").split():
            self.search_blocks.append((tag, a))
        if a.get("id"):
            self.ids.add(a["id"])
        self.classes.update(a.get("class", "").split())
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "img" and a.get("src"):
            self.images.append(a["src"])

    def handle_data(self, data):
        self.text_parts.append(data)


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
    site_url = website["site-url"].rstrip("/")
    template = yaml.safe_load((ROOT / ".github/ISSUE_TEMPLATE/article-feedback.yml").read_text(encoding="utf-8"))
    fields = {field["id"]: field for field in template["body"] if "id" in field}
    require(set(fields) == {"article_name", "article_url", "feedback"} and
            fields["feedback"]["type"] == "textarea" and
            fields["feedback"]["validations"]["required"], "feedback form has one free-text contribution field")
    require(set(template["labels"]) == {"type: quality", "requirement: SHOULD"} and
            template["assignees"] == ["jo7ueb"], "feedback template sets triage metadata")
    for aid in ("gradient-descent", "derivative", "optimization-work"):
        article = page(f"knowledge/{aid}/index.html")
        urls = [href for href in article.links if href.startswith(repo + "/issues/new?")]
        require(len(urls) == 1, f"one direct feedback link: {aid}")
        params = parse_qs(urlsplit(urls[0]).query)
        expected_meta = yaml.safe_load(
            (ROOT / "build/fixture/knowledge" / aid / "index.qmd").read_text(encoding="utf-8").split("---", 2)[1])
        title = expected_meta["title"]
        require(params == {"template": ["article-feedback.yml"], "title": [("訂正・提案：" + title)[:240]],
                           "article_name": [title], "article_url": [f"{site_url}/knowledge/{aid}/index.html"]},
                f"feedback link targets correct article and form: {aid}")
        require("nepobok-article-feedback" in article.classes, "visible article feedback link")
    special = '日本語 & # + / ? " < >'
    params = parse_qs(urlsplit(article_feedback_url(repo, site_url, "example", special)).query)
    require(params["article_name"] == [special] and params["title"] == ["訂正・提案：" + special],
            "feedback parameters preserve reserved characters")
    require(not any(href.startswith(repo + "/issues/new?") for href in page("index.html").links),
            "non-article pages do not link to article-specific feedback")
    expected = f"{repo}/blob/{branch}/docs/examples/architecture-fixture/README.md"
    require(expected in gp.links, "repository document resolved without copying")
    article = FIXTURE / "content/articles/mathematics/optimization/gradient-descent/gradient-descent.md"
    target, aid = resolve_link("../../../../../README.md#example", article, FIXTURE,
                               "https://example.org/other/repository", "other-branch")
    require(target == "https://example.org/other/repository/blob/other-branch/docs/examples/architecture-fixture/README.md#example"
            and aid is None, "repository relocation preserves source and fragment")
    target, aid = resolve_link("../../calculus/derivative.md#definition", article, FIXTURE,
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
    require("nepobok-classification" in gp.classes and
            has_link(g, "/kinds/method/") and
            has_link(g, "/domains/mathematics/optimization/") and
            has_link(g, "/domains/artificial-intelligence/learning/"),
            "article classification links")
    topic = tag_id("数値最適化")
    require(has_link(g, f"/tags/{topic}/") and
            has_link(f"tags/{topic}/index.html", "/knowledge/gradient-descent/") and
            has_link("tags/index.html", f"/tags/{topic}/") and
            has_link("articles/index.html", "/tags/"), "topic navigation")
    require(tag_id("a/b") != tag_id("a-b") and re.fullmatch(r"[0-9a-f]{64}", tag_id("../数値最適化")),
            "topic identifiers are path-safe and distinct")
    sample = article_classification({"kind": "work", "domains": ["example"],
                                     "tags": ["<tag>", "<tag>", " "]},
                                    {"example": {"title": "<domain>"}})
    require(sample.count('nepobok-chip-topic"') == 1 and "&lt;tag&gt;" in sample
            and "&lt;domain&gt;" in sample, "classification deduplication and escaping")
    sample = article_classification({"kind": "concept", "domains": ["example"]},
                                    {"example": {"title": "Example"}})
    require('nepobok-chip-topic"' not in sample, "no empty topic chip")
    credits = read_credits(ROOT / "credits.yml")
    founder = credits["founder"]
    require(founder["name_ja"] in (ROOT / "README.md").read_text(encoding="utf-8"), "README names the project founder")
    label = "Founded and maintained by " + founder["name_en"]
    footer_label = "創設・運営：" + founder["short_name_ja"]
    about = page("about/index.html")
    require(founder["short_name_ja"] in "".join(about.text_parts) and "貢献者" in "".join(about.text_parts)
            and founder["url"] in about.links and founder["name_ja"] not in "".join(about.text_parts)
            and founder["name_en"] not in "".join(about.text_parts),
            "About page displays surname, personal website and contributor credits")
    require(label in "".join(page("index.html").text_parts), "English landing credit")
    for route in ("index.html", g, d, "collections/index.html", "articles/index.html"):
        require(footer_label in "".join(page(route).text_parts) and has_link(route, "/about/"),
                "project attribution and About link: " + route)
    with TemporaryDirectory() as temp:
        out = Path(temp)
        (out / "index.qmd").write_text("<!-- NEPOBOK_PROJECT_CREDIT -->", encoding="utf-8")
        sample = {"founder": founder, "contributors": [{"name": "Example Contributor", "contribution": "説明の改善"}]}
        credit_file = out / "credits.yml"
        credit_file.write_text(dump_yaml(sample), encoding="utf-8")
        website = {"repo-url": repo, "repo-branch": branch, "page-footer": {}}
        stage_credits(out, website, read_credits(credit_file))
        require("Example Contributor" in (out / "about/index.qmd").read_text(encoding="utf-8"),
                "a reviewed contributor can be added without changing templates")
        sample["contributors"].append({"name": "Example Contributor", "contribution": "重複"})
        credit_file.write_text(dump_yaml(sample), encoding="utf-8")
        try:
            read_credits(credit_file)
        except ValueError:
            pass
        else:
            raise AssertionError("duplicate credit was accepted")
    with TemporaryDirectory() as temp:
        out = Path(temp)
        (out / "index.qmd").write_text("<!-- NEPOBOK_PROJECT_HISTORY -->", encoding="utf-8")
        rows = [{"id": "derivative", "action": "modify", "previous": None,
                 "date": "2026-11-29", "sha": f"{i:040x}", "summary": f"change-{i:02d}",
                 "pr": "12" if i == 0 else None} for i in range(12)]
        articles = {"derivative": ({"title": "微分"},)}
        stage_history(out, articles, repo, rows)
        home_source = (out / "index.qmd").read_text(encoding="utf-8")
        full_source = (out / "history/index.qmd").read_text(encoding="utf-8")
        require(home_source.count('class="history-kind"') == 10 and "change-09" not in home_source
                and "change-11" in full_source, "recent list capped at ten; all changes retained")
        require(f"{repo}/pull/12" in full_source and "knowledge/derivative/index.qmd" in full_source,
                "history links to available PR and article")
        require("初版公開日：確認できるデプロイ記録なし" in article_history(rows, articles, repo),
                "Git date is not misrepresented as deployment date")
    home = page("index.html")
    collections = page("collections/index.html")
    require("nepobok-project-credit" in home.classes, "project attribution in hero")
    require("nepobok-hero" in home.ids, "static mission remains available without JavaScript")
    require(any(s.endswith("knowledge-graph-layout.js") for s in home.scripts) and
            (SITE / "knowledge-graph-layout.js").is_file(), "local 3D layout script published")
    require(home.graph is not None and home.graph_hidden, "graph payload hidden until JavaScript initializes")
    require(any(s.endswith("knowledge-graph.js") for s in home.scripts) and
            (SITE / "knowledge-graph.js").is_file(), "local graph script published")
    graph_nodes = {n["id"]: n for n in home.graph["nodes"]}
    require(set(graph_nodes) == {"gradient-descent", "derivative", "optimization-work"}, "graph uses only canonical fixture articles")
    require(all(n["url"] == f"knowledge/{aid}/index.html" and (SITE / n["url"]).is_file()
                for aid, n in graph_nodes.items()), "all graph node URLs exist")
    require(all(n["title"] and n["summary"] and n["kind"] for n in graph_nodes.values()),
            "graph nodes carry meaningful article labels and descriptions")
    require(all(aid in graph_nodes for group in home.graph["groups"] for aid in group["members"]),
            "graph navigation groups contain only published articles")
    require(set(graph_nodes["gradient-descent"]["domains"]) == {"mathematics", "artificial-intelligence"},
            "graph preserves multiple root domains")
    require({(e["source"], e["target"], e["type"]) for e in home.graph["edges"]} == {
        ("gradient-descent", "derivative", "reference"),
        ("gradient-descent", "derivative", "prerequisite"),
        ("optimization-work", "derivative", "reference"),
    }, "graph distinguishes actual directed reference and prerequisite relationships")
    require("NEPOBOK is Evidence-based, Principle-Oriented Body of Knowledge" in home.raw,
            "formal project name retained on home")
    require("Understand the principles. Explore the unknown." in home.raw,
            "English slogan retained on home")
    require("原理を理解し、未知を探究する。" in home.raw, "domain-independent mission")
    require(has_link("index.html", "/history/"), "history entry from landing")
    require("nepobok-recent-history" in home.classes, "compact recent history disclosure")
    require(has_link(g, "/history/"), "article links to site history")
    require("更新履歴" in gp.raw and "初版公開日" in gp.raw, "article history visible without JS")
    require("記録された更新はありません" in page("history/index.html").raw, "fixture does not borrow production history")
    require(has_link("index.html", "/collections/"), "curated knowledge entry")
    require(has_link("index.html", "/articles/"), "all articles entry")
    require(has_link("index.html", "/domains/"), "secondary domain navigation")
    for domain in ("mathematics", "artificial-intelligence"):
        require(has_link("index.html", f"/domains/{domain}/"), "populated root domain: " + domain)
    require(not has_link("index.html", "/domains/education/"), "empty domain omitted on home")
    require(not has_link("index.html", "/kinds/"), "kind index remains secondary")
    require(not any("/knowledge/" in urlsplit(urljoin("/index.html", href)).path
                    for href in home.links if not urlsplit(href).netloc),
            "home contains no individual article listings")
    require(all(label not in "".join(home.text_parts) for label in ("最適化を理解する", "勾配法を学ぶ")),
            "full curated structure moved off home")
    require("最適化を理解する" in collections.raw and "勾配法を学ぶ" in collections.raw,
            "curated knowledge entry retained")
    require(has_link("collections/index.html", "/knowledge/gradient-descent/"), "curated article")
    require(has_link("collections/index.html", "/knowledge/derivative/"), "unlisted article")
    require("未登録のテーマ" not in collections.raw and "未登録の体系" not in collections.raw,
            "empty curated entries omitted")
    for aid in ("gradient-descent", "derivative"):
        require(has_link("articles/index.html", f"/knowledge/{aid}/"), "all articles: " + aid)
    require(has_link("articles/index.html", "/domains/") and
            has_link("articles/index.html", "/kinds/"), "secondary browse indexes")
    require(not has_link("domains/index.html", "/domains/education/"), "empty domain omitted")
    require(not has_link("kinds/index.html", "/kinds/guide/"), "empty kind omitted")
    w = "knowledge/optimization-work/index.html"
    wp = page(w)
    require(has_link("kinds/work/index.html", "/knowledge/optimization-work/"), "work kind index")
    require(has_link(w, "/knowledge/derivative/#definition") and "ref-boyd2004convex" in wp.ids,
            "review Markdown link and citation resolved")
    reviewed = wp.raw[wp.raw.index("対象文献"):wp.raw.index("モチベーション")]
    require(all(value in reviewed for value in ("Stephen Boyd", "Lieven Vandenberghe",
                "2004", "Convex Optimization", "Cambridge University Press",
                "https://web.stanford.edu/~boyd/cvxbook/")) and "data-cites=" not in reviewed,
            "full reviewed work bibliographic details displayed before summary")
    require(all(cls in wp.classes for cls in ("nepobok-reviewed-work", "nepobok-work-label",
                "nepobok-work-title", "nepobok-work-authors", "nepobok-work-venue", "nepobok-work-link")),
            "paper masthead semantic presentation classes")
    require("<ul" not in reviewed and "<ol" not in reviewed and
            reviewed.index("Convex Optimization") < reviewed.index("Stephen Boyd") <
            reviewed.index("Cambridge University Press"),
            "paper masthead title before authors and venue, without list markers")
    labels = ("モチベーション", "着想", "提案手法", "実証", "発見", "限界")
    positions = [wp.raw.index(label) for label in labels]
    require(positions == sorted(positions) and "table" in wp.tags and "math" in wp.classes
            and "複数段落も許容する" in wp.raw, "generated review table order and Markdown")
    require((SITE / "domains/education/index.html").is_file() and
            (SITE / "kinds/work/index.html").is_file(), "existing index URLs retained")
    require("nepobok-article-meta" in gp.classes, "article metadata presentation wrapper")
    require("sourceCode" in gp.classes and "pre" in gp.tags, "highlighted code example")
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
    require(len(gp.search_blocks) == 1, "one search-only block")
    tag, attrs = gp.search_blocks[0]
    require(tag == "div" and "hidden" in attrs and attrs.get("aria-hidden") == "true",
            "search-only terms hidden from visual and accessibility trees")
    for article in (gp, dp):
        require(all(label not in article.raw for label in
                    ("検索用索引", "別名・タグ：", "LaTeX原文：", "文献識別子：")),
                "no generated search headings or labels in article or TOC")
    text = unescape(json.dumps(records, ensure_ascii=False))
    for term in ("勾配降下法", "目的関数"):
        require(term in text, "indexed article content: " + term)
    root_records = [x for x in records if x.get("href") == g]
    require(len(root_records) == 1 and root_records[0].get("section") == "",
            "search metadata points to canonical article, not a hidden section")
    root_text = unescape(root_records[0]["text"])
    for term in ("GD", "gradient descent", "数値最適化",
                 r"x_{k+1}=x_k-\eta f'(x_k)", "boyd2004convex"):
        require(term in root_text, "indexed search-only term: " + term)
    require(all("検索用索引" not in x.get("section", "") for x in records),
            "no artificial search-result section")
    require("検証用" in gp.raw, "fixture labeled")
    print("Fixture HTML and index checks complete; actual search UI and mobile layout remain manual.")


if __name__ == "__main__":
    main()
