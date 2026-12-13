# SPDX-License-Identifier: GPL-3.0-or-later
"""Stage a Quarto website from canonical NEPOBOK Markdown and BibTeX."""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
from pandoc_session import pandoc, PANDOC_STATS
from collections import defaultdict
from html import escape
from pathlib import Path
from urllib.parse import quote, unquote, urlencode, urlsplit, urlunsplit

import yaml

from change_history import collect

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build"
FIXTURE = ROOT / "docs/examples/architecture-fixture"
ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
from article_contracts import CONTRACTS, KINDS, REVIEW_FIELDS, check_review, check_contract


def parse_fragments(values):
    """Parse independent Markdown fragments in one Pandoc invocation.

    Fenced Divs preserve block-level Markdown, unlike pipe-table escaping.
    Choose a fence longer than all colon runs in the input, and verify that
    Pandoc returned exactly the wrappers we supplied, in order.
    """
    if not values:
        return []
    fence = ":" * max(3, 1 + max(
        (len(m.group()) for value in values for m in re.finditer(r":+", value)),
        default=0))
    parts = []
    for i, value in enumerate(values):
        if not value.strip():
            raise ValueError("Empty Markdown fragment")
        # Standalone document metadata is not part of a table cell.
        if re.match(r"^\s*---[ \t]*\n", value):
            raise ValueError("Embedded document metadata is not allowed")
        parts.append(f"{fence} {{#nepobok-fragment-{i}}}\n\n{value}\n\n{fence}")
    parsed = json.loads(pandoc(["-f", "markdown", "-t", "json"], "\n\n".join(parts)))
    blocks = parsed["blocks"]
    if parsed["meta"] or len(blocks) != len(values):
        raise ValueError("Markdown fragment boundaries changed during parsing")
    result = []
    for i, block in enumerate(blocks):
        if (block.get("t") != "Div" or block["c"][0][0] != f"nepobok-fragment-{i}"
                or not block["c"][1]):
            raise ValueError(f"Invalid Markdown fragment {i}")
        result.append(block["c"][1])
    return result


def article_ast(meta, body, *, events=None, map_topics=None):
    """Build one AST so all generated Markdown follows normal link/citation processing."""
    check_contract(meta, events=events)
    ast = json.loads(pandoc(["-f", "markdown", "-t", "json"], body))
    _, section, fields = CONTRACTS[meta["kind"]]
    summaries = [("サマリー", [(label, meta[section][key]) for key, label in fields])]
    if "review" in meta and meta["kind"] != "work":
        summaries.append(("文献レビュー", [(label, meta["review"][key]) for key, label in REVIEW_FIELDS]))
    fragments = []
    def add(value):
        i = len(fragments)
        fragments.append(value)
        return i

    tables = []
    def queue_table(heading, headers, rows):
        if any(node.get("t") == "Header" and node["c"][0] == 2
               and node["c"][2] == [{"t": "Str", "c": heading}]
               for node in nodes(ast)):
            raise ValueError(f"{meta['id']}: {heading} heading is generated")
        skeleton = f"## {heading}\n\n| " + " | ".join(headers) + " |\n"
        skeleton += "| " + " | ".join("---" for _ in headers) + " |\n"
        skeleton += ("| " + " | ".join("placeholder" for _ in headers) + " |\n") * len(rows)
        tables.append((add(skeleton),
                       [[add(value) if value else None for value in values] for values in rows]))

    work = add("対象文献：" + " ".join(f"[@{key}]" for key in meta["reviewed_works"])) if meta["kind"] == "work" else None
    for heading, rows in summaries:
        queue_table(heading, ("観点", "要点"), rows)
    if meta["kind"] == "timeline":
        rows = meta.get("events", events)
        queue_table("年表", ("日付", "領域", "出来事", "出典", "公開形態", "意義"),
            [(e["date"], e.get("area", ""), e["title"], "\n\n".join(e["sources"]),
              e.get("publication", ""), e["significance"]) for e in sorted(rows, key=lambda e: e["date"])])

    map_fragment = None
    if map_topics is not None:
        headings = [i for i, node in enumerate(ast["blocks"])
                    if node.get("t") == "Header" and node["c"][0] == 2
                    and node["c"][2] == [{"t": "Str", "c": "領域別の知識体系"}]]
        if len(headings) != 1:
            raise ValueError(f"{meta['id']}: map requires one 領域別の知識体系 heading")
        begin = headings[0] + 1
        end = next((i for i in range(begin, len(ast["blocks"]))
                    if ast["blocks"][i].get("t") == "Header" and ast["blocks"][i]["c"][0] <= 2),
                   len(ast["blocks"]))
        if any(node.get("t") == "Header" for node in ast["blocks"][begin:end]):
            raise ValueError(f"{meta['id']}: map topic headings are generated from navigation.yml")
        content = []
        for topic, members in map_topics:
            title = (topic.get("code", "") + " " + topic["title"]).strip()
            content.append("### " + md_text(title) + "\n\n" + md_text(topic["description"]) + "\n\n"
                           + "\n".join("- " + link(name, target) for aid, name, target in members))
        if content:
            map_fragment = add("\n\n".join(content))

    # One invocation for all generated sections, regardless of table dimensions.
    parsed = parse_fragments(fragments)
    generated = []
    if work is not None:
        generated.extend(parsed[work])
    for table_index, (skeleton, row_indices) in enumerate(tables):
        blocks = parsed[skeleton]
        table = next(block for block in blocks if block["t"] == "Table")
        # Only the generated work review summary: leave data tables unchanged.
        if meta["kind"] == "work" and table_index == 0:
            table["c"][0][1].append("nepobok-review-summary")
            table["c"][4][0][1] = 1  # semantic row headers
        for values, row in zip(row_indices, table["c"][4][0][3], strict=True):
            for index, cell in zip(values, row[1], strict=True):
                cell[4] = parsed[index] if index is not None else []
        generated.extend(blocks)
    if map_fragment is not None:
        ast["blocks"][end:end] = parsed[map_fragment]
    ast["blocks"] = generated + ast["blocks"]
    return ast


def article_events(meta, path):
    if "events_file" not in meta:
        return None
    if meta["events_file"] != "events.yml":
        raise ValueError(f"{meta['id']}: invalid events_file")
    file = path.parent / "events.yml"
    if not file.is_file() or file.is_symlink():
        raise ValueError(f"{meta['id']}: missing or unsafe events.yml")
    return read_yaml(file)


def article_files(article_root):
    """Discover ID-named sources under semantic folders and validate asset bundles."""
    paths, seen = [], set()

    def add(path):
        aid = path.stem
        if (not ID.fullmatch(aid) or aid == "index" or aid in seen
                or path.is_symlink() or not path.is_file()):
            raise ValueError(f"Invalid or duplicate article source filename: {path}")
        seen.add(aid)
        paths.append(path)

    def walk(directory):
        entries = sorted(directory.iterdir())
        depth = len(directory.relative_to(article_root).parts)
        if directory != article_root and not ID.fullmatch(directory.name):
            raise ValueError(f"Invalid article classification folder: {directory}")
        if any(item.is_symlink() for item in entries):
            raise ValueError(f"Unsafe article source: {directory}")
        expected = directory / f"{directory.name}.md"
        assets = {item.name for item in entries if item.name in ("figures", "events.yml")}
        if assets:
            if (depth < 2 or expected not in entries
                    or any(item.name not in {expected.name, "figures", "events.yml"} for item in entries)):
                raise ValueError(f"Invalid article asset bundle: {directory}")
            figures = directory / "figures"
            events = directory / "events.yml"
            if ("figures" in assets and (not figures.is_dir()
                    or not any(p.is_file() for p in figures.rglob("*"))
                    or any(p.is_symlink() for p in figures.rglob("*")))):
                raise ValueError(f"Invalid article figures: {directory}")
            if "events.yml" in assets and not events.is_file():
                raise ValueError(f"Invalid article events: {directory}")
            add(expected)
            return
        if depth and entries == [expected]:
            raise ValueError(f"Unnecessary article-only folder: {directory}")
        for item in entries:
            if item.is_dir():
                walk(item)
            elif item.suffix == ".md" and depth:
                add(item)
            else:
                raise ValueError(f"Unexpected article source: {item}")

    if article_root.is_symlink() or not article_root.is_dir():
        raise ValueError(f"Invalid article root: {article_root}")
    walk(article_root)
    return sorted(paths)


def navigation_maps(root):
    """Use navigation membership as the sole source of map topic lists."""
    navigation = read_yaml(root / "content/navigation.yml") or {}
    titles, paths, map_ids = {}, {}, set()
    for path in article_files(root / "content/articles"):
        meta, _ = read_article(path)
        titles[meta["id"]] = meta["title"]
        paths[meta["id"]] = path
        if meta["kind"] == "map":
            map_ids.add(meta["id"])
    maps = {}
    for collection in navigation.get("collections", []):
        aid = collection.get("overview")
        # Navigation also supports unpublished planning entries and ordinary overviews.
        if aid not in map_ids:
            continue
        if aid in maps:
            raise ValueError(f"Duplicate navigation map overview: {aid}")
        topics = []
        codes = set()
        for topic in collection["topics"]:
            code = topic.get("code")
            if code is not None:
                if not isinstance(code, str) or not re.fullmatch(r"[A-Z][0-9]+", code) or code in codes:
                    raise ValueError(f"Invalid or duplicate topic code: {code}")
                codes.add(code)
            members = topic["articles"]
            if not isinstance(members, list) or not all(isinstance(a, str) for a in members) or len(set(members)) != len(members):
                raise ValueError(f"Invalid navigation members: {members}")
            include = topic.get("include_in_map", True)
            if type(include) is not bool:
                raise ValueError("include_in_map must be boolean")
            published = [(a, titles[a], Path(os.path.relpath(paths[a], paths[aid].parent)).as_posix())
                         for a in members if a in titles]
            if include and published:
                topics.append((topic, published))
        if not topics:
            raise ValueError(f"{aid}: no published navigation topics")
        maps[aid] = topics
    if map_ids - maps.keys():
        raise ValueError(f"Map articles require navigation overview: {sorted(map_ids - maps.keys())}")
    return maps


def read_yaml(path):
    return yaml.safe_load(path.read_text(encoding="utf-8")) if path.exists() else {}


def dump_yaml(data):
    return yaml.safe_dump(data, allow_unicode=True, sort_keys=False)


def write_page(path, meta, body):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("---\n" + dump_yaml(meta) + "---\n\n" + body + "\n", encoding="utf-8")


def read_credits(path):
    """Load only the public project-level attribution, never rights/consent records."""
    data = read_yaml(path)
    def public_text(value):
        return isinstance(value, str) and bool(value.strip()) and value == value.strip() and all(
            c.isprintable() for c in value)
    if (not isinstance(data, dict) or set(data) != {"founder", "contributors"}
            or not isinstance(data["founder"], dict) or not isinstance(data["contributors"], list)):
        raise ValueError("Invalid public project credits")
    founder = data["founder"]
    if set(founder) != {"name_en", "name_ja", "short_name_ja", "url"} or not all(
            public_text(value) for value in founder.values()):
        raise ValueError("Invalid founder credit")
    url = urlsplit(founder["url"])
    if (url.scheme != "https" or not url.hostname or url.username or url.password
            or re.search(r'[\s<>()\\]', founder["url"])):
        raise ValueError("Invalid founder website URL")
    names = {founder[key].casefold() for key in ("name_en", "name_ja", "short_name_ja")}
    for entry in data["contributors"]:
        if (not isinstance(entry, dict) or set(entry) != {"name", "contribution"}
                or not all(public_text(entry[k]) for k in ("name", "contribution"))
                or entry["name"].casefold() in names):
            raise ValueError("Invalid or duplicate public contributor credit")
        names.add(entry["name"].casefold())
    return data


def stage_credits(out, website, credits):
    founder = credits["founder"]
    label = "Founded and maintained by " + founder["name_en"]
    short_name = founder["short_name_ja"]
    website["page-footer"]["center"] = [{"text": "創設・運営：" + short_name, "href": "about/index.qmd"}]
    home = out / "index.qmd"
    marker = "<!-- NEPOBOK_PROJECT_CREDIT -->"
    template = home.read_text(encoding="utf-8")
    if template.count(marker) != 1:
        raise ValueError("Expected one project attribution marker on home")
    home.write_text(template.replace(marker, link(label, "about/index.qmd")
                                    + "{.nepobok-project-credit}"), encoding="utf-8")
    lines = [
        f"NEPOBOKは **{link(short_name, founder['url'])}** が創設・運営する公開知識体系です。",
        "",
        "個人の研究・教育・実務・日常の探究を通じた知識の蓄積を基盤とし、生涯にわたる知的活動の一環として継続的に発展させます。特定の所属機関の公式事業であることを前提とせず、外部からの自発的な貢献を歓迎します。",
        "",
        "## 創設・運営",
        "",
        link(short_name, founder["url"]),
        "",
        "## 貢献者",
        "",
    ]
    if credits["contributors"]:
        for entry in credits["contributors"]:
            lines.append(f'- **{md_text(entry["name"])}**：{md_text(entry["contribution"])}')
    else:
        lines.append("公開クレジットに登録された外部貢献者はまだいません。")
    repo = website["repo-url"].rstrip("/")
    branch = quote(website["repo-branch"], safe="")
    lines += [
        "",
        "## 貢献と帰属",
        "",
        "プロジェクトの創設・運営への帰属と、個別の記事・図表・コードの著作者、貢献者、第三者素材、AI利用の来歴は区別します。公開クレジットは確認済みの貢献と公開同意に基づいて更新します。",
        "",
        "- " + link("プロジェクトの理念・運営方針", f"{repo}/blob/{branch}/README.md"),
        "- " + link("貢献ガイドライン", f"{repo}/blob/{branch}/CONTRIBUTING.md"),
        "- " + link("ライセンスと帰属表示", f"{repo}/blob/{branch}/docs/governance/licensing.md"),
        "- " + link("公開クレジットの正本", f"{repo}/blob/{branch}/credits.yml"),
    ]
    write_page(out / "about/index.qmd", {"title": "NEPOBOKについて", "toc": False},
               "\n".join(lines))


def nodes(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from nodes(child)
    elif isinstance(value, list):
        for child in value:
            yield from nodes(child)


def md_text(value):
    return re.sub(r'([\\\x60*_{}\[\]<>#!|$])', r'\\\1', str(value).replace("\n", " "))


def link(label, target):
    return f"[{md_text(label)}]({target})"


def reviewed_work_record(raw, key):
    """Require explicit BibTeX case protection for a reviewed work's full title."""
    if not re.search(r"(?im)^\s*title\s*=\s*\{\{.*\}\}\s*,?\s*$", raw):
        raise ValueError(f"{key}: reviewed work title must use double braces to preserve official capitalization")
    records = json.loads(pandoc(["-f", "bibtex", "-t", "csljson"], raw))
    if len(records) != 1 or records[0].get("id") != key or not records[0].get("title"):
        raise ValueError(f"Invalid reviewed work: {key}")
    return records[0]


def reviewed_work_markdown(record):
    """Render a paper-style bibliographic masthead rather than a list item."""
    names = []
    for name in record.get("author", []):
        names.append(name.get("literal") or " ".join(
            name.get(field, "") for field in ("given", "non-dropping-particle", "family", "suffix")
            if name.get(field)))
    dates = record.get("issued", {}).get("date-parts", [])
    year = str(dates[0][0]) if dates and dates[0] else ""
    title = record.get("title", "")
    venue = record.get("container-title") or record.get("publisher") or record.get("collection-title")
    parts = ["::: {.nepobok-reviewed-work}", "[対象文献]{.nepobok-work-label}",
             "[**" + md_text(title) + "**]{.nepobok-work-title}"]
    if names:
        parts.append("[" + md_text(", ".join(names)) + "]{.nepobok-work-authors}")
    publication = [md_text(venue)] if venue else []
    if year:
        publication.append(md_text(year))
    details = ", ".join(md_text(record[k]) for k in ("volume", "issue", "page") if record.get(k))
    if details:
        publication.append(details)
    if publication:
        parts.append("[" + " · ".join(publication) + "]{.nepobok-work-venue}")
    doi = record.get("DOI", "")
    url = record.get("URL") or ("https://doi.org/" + doi if doi else "")
    if url and urlsplit(url).scheme in ("https", "http") and urlsplit(url).netloc:
        safe_url = quote(url, safe=":/?#[]@!$&'()*+,;=%")
        parts.append(link("原著を読む", "<" + safe_url + ">") + "{.nepobok-work-link}")
    parts.append(":::")
    return "\n\n".join(parts)


def tag_id(tag):
    # Stable ASCII path for the exact UTF-8 tag; never interpret tags as paths.
    return hashlib.sha256(tag.encode("utf-8")).hexdigest()


def article_classification(meta, taxonomy):
    entries = [("kind", KINDS[meta["kind"]], "../../kinds/" + meta["kind"] + "/index.html")]
    entries.extend(("domain", taxonomy[d]["title"], "../../domains/" + d + "/index.html")
                   for d in meta["domains"])
    entries.extend(("topic", tag, "../../tags/" + tag_id(tag) + "/index.html")
                   for tag in dict.fromkeys(meta.get("tags", [])) if tag.strip())
    links = "".join(
        f'<a class="nepobok-chip nepobok-chip-{kind}" href="{escape(href, quote=True)}">'
        f'{escape(label)}</a>' for kind, label, href in entries)
    # Links are present in the static document even if JS is unavailable.
    # Move into the native Quarto title block without replacing its template.
    return ('```{=html}\n<nav id="nepobok-article-classification" '
            'class="nepobok-classification" aria-label="記事の分類">' + links + '</nav>\n'
            '<script>(function(){const n=document.getElementById("nepobok-article-classification");'
            'const h=document.getElementById("title-block-header");'
            'if(n&&h)h.prepend(n);})();</script>\n```')


def read_article(path):
    parts = path.read_text(encoding="utf-8").splitlines(keepends=True)
    if not parts or parts[0].strip() != "---":
        raise ValueError(f"Missing front matter: {path}")
    end = next(i for i in range(1, len(parts)) if parts[i].strip() == "---")
    meta = yaml.safe_load("".join(parts[1:end]))
    if (path.stem != meta["id"] or meta["id"] == "index"
            or not ID.fullmatch(meta["id"])):
        raise ValueError(f"Invalid article ID: {path}")
    return meta, "".join(parts[end + 1:])


def provenance(meta):
    p = meta["provenance"]
    initial = {"human": "人間", "ai": "AI", "collaborative": "共同"}[p["initial_creation"]]
    ai = p["ai_contributors"]
    human = p["human_contribution"]
    editing = "人間とAIの共同" if human and ai else "人間" if human else "AI"
    lines = ["## 来歴", "", f"- 初稿：{initial}", f"- 執筆・編集：{editing}"]
    if ai:
        lines.append("- AI関与：" + "、".join(
            f'{md_text(a["tool"])}（{md_text(a["model"] or "モデル不明")}）' for a in ai))
    return "\n".join(lines)


def resolve_link(url, article, source, repository_url, repository_branch, *, image=False):
    """Resolve source-relative paths to staged pages/assets or repository documents."""
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not parts.path or parts.path.startswith("/"):
        return url, None
    dest = (article.parent / unquote(parts.path)).resolve()
    if not dest.is_relative_to(ROOT) or not dest.exists():
        raise ValueError(f"Invalid local reference: {article}: {url}")
    article_root = source / "content/articles"
    target_id = None
    if dest.is_relative_to(article_root):
        relative = dest.relative_to(article_root)
        if "figures" in relative.parts:
            i = relative.parts.index("figures")
            owner = article_root.joinpath(*relative.parts[:i])
            if (i >= 2 and (owner / f"{owner.name}.md").is_file()
                    and dest.is_file() and i < len(relative.parts) - 1):
                path = "../" + quote("/".join((owner.name, *relative.parts[i:])), safe="/")
            else:
                path = None
        elif dest.is_file() and dest.suffix == ".md" and ID.fullmatch(dest.stem):
            if image:
                raise ValueError(f"Article is not an image: {article}: {url}")
            target_id = dest.stem
            path = f"../{target_id}/index.qmd"
        else:
            path = None
    else:
        path = None
    if path is not None:
        return urlunsplit(("", "", path, parts.query, parts.fragment)), target_id
    if image:
        raise ValueError(f"Image is outside the staged figures: {article}: {url}")
    # Repository documents are not copied into the public site.
    kind = "tree" if dest.is_dir() else "blob"
    path = quote(dest.relative_to(ROOT).as_posix(), safe="/")
    link = f"{repository_url.rstrip('/')}/{kind}/{quote(repository_branch, safe='')}/{path}"
    return urlunsplit((*urlsplit(link)[:3], parts.query, parts.fragment)), None


HISTORY_LABELS = {"add": "新規", "modify": "改訂", "delete": "削除", "rename": "改名"}


def history_line(row, articles, repo, prefix, *, include_article=True):
    aid = row["id"]
    label = HISTORY_LABELS[row["action"]]
    title = articles[aid][0]["title"] if aid in articles else aid
    target = link(title, f"{prefix}{aid}/index.qmd") if aid in articles else md_text(title)
    commit = link(row["sha"][:8], f'{repo}/commit/{row["sha"]}')
    pr = (" · " + link("PR #" + row["pr"], f'{repo}/pull/{row["pr"]}')) if row["pr"] else ""
    rename = f'（旧ID：{md_text(row["previous"])}）' if row["previous"] else ""
    article = f" {target}{rename}" if include_article else rename
    summary = row["summary"]
    if re.match(r"^Merge pull request #\d+\b", summary):
        summary = ""
    description = f" — {md_text(summary)}" if summary else ""
    return f'- {row["date"]} · {label}{article}{description}（{commit}{pr}）'


def stage_history(out, articles, repo, events):
    repo = repo.rstrip("/")
    heading = "以下は承認済みtrunkのGit履歴に基づく知識記事の変更です（日本時間）。実際のサイト公開日時とは異なる場合があります。"
    lines = [history_line(row, articles, repo, "../knowledge/") for row in events]
    write_page(out / "history/index.qmd", {"title": "更新履歴", "toc": False, "search": False},
               heading + "\n\n" + ("\n".join(lines) if lines else "記録された更新はありません。"))
    # Keep the immersive landing compact: the list is visible on demand.
    # Link to the generated history page even without JavaScript.
    home = out / "index.qmd"
    marker = "<!-- NEPOBOK_PROJECT_HISTORY -->"
    template = home.read_text(encoding="utf-8")
    if template.count(marker) != 1:
        raise ValueError("Expected one history marker on home")
    # Native disclosure is initially closed; use raw HTML for predictable markup.
    groups = defaultdict(list)
    for row in events[:10]:
        groups[row["date"]].append(row)
    sections = []
    for date, rows in groups.items():
        entries = []
        for row in rows:
            aid = row["id"]
            label = escape(HISTORY_LABELS[row["action"]])
            title = escape(articles[aid][0]["title"] if aid in articles else aid)
            target = f'<a href="knowledge/{quote(aid, safe="")}/index.html">{title}</a>' if aid in articles else title
            entries.append(f'<li><span class="history-kind">{label}</span><span>{target}</span></li>')
        sections.append(f'<p class="history-date"><time datetime="{escape(date)}">{escape(date)}</time></p><ul>'
                        + "".join(entries) + "</ul>")
    details = ('\n```{=html}\n<details class="nepobok-recent-history" id="nepobok-recent-history">'
               '<summary>最近の更新を見る</summary><div class="history-panel">'
               + ("".join(sections) if sections else "<p>記録された更新はありません。</p>")
               + '<a class="history-all" href="history/index.html">すべての更新履歴 →</a>'
               '</div></details>\n```\n')
    home.write_text(template.replace(marker, details), encoding="utf-8")


def article_history(rows, articles, repo):
    lines = ["## 更新履歴", "", "初版公開日：確認できるデプロイ記録なし"]
    if rows:
        lines += ["", f'Git初回記録：{rows[-1]["date"]} · 最終更新（Git）：{rows[0]["date"]}',
                  "", *[history_line(row, articles, repo.rstrip("/"), "../", include_article=False)
                        for row in rows]]
    else:
        lines += ["", "承認済みGit履歴にはまだ記録がありません。"]
    lines += ["", link("サイト全体の更新履歴", "../../history/index.qmd")]
    return "\n".join(lines)


def article_feedback_url(repository_url, site_url, aid, title):
    """Prefill the GitHub form using stable published article identity."""
    params = {
        "template": "article-feedback.yml",
        "title": ("訂正・提案：" + title)[:240],
        "article_name": title,
        "article_url": f"{site_url.rstrip('/')}/knowledge/{quote(aid, safe='')}/index.html",
    }
    return repository_url.rstrip("/") + "/issues/new?" + urlencode(params)


def stage(source, out, fixture=False, *, prepared=None):
    # Only stage a fixed, disposable project directory; never write into sources.
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(ROOT / "site", out)
    config = read_yaml(out / "_quarto.yml")
    website = config["website"]
    repository_url = website["repo-url"]
    repository_branch = website["repo-branch"]
    site_url = website["site-url"]
    website["navbar"]["right"][0]["href"] = repository_url
    website["page-footer"]["right"][0]["href"] = repository_url.rstrip("/") + "/issues"
    stage_credits(out, website, read_credits(ROOT / "credits.yml"))
    website["navbar"]["left"].append({"href": "history/index.qmd", "text": "更新履歴"})
    (out / "_quarto.yml").write_text(dump_yaml(config), encoding="utf-8")
    taxonomy = read_yaml(source / "content/taxonomy.yml") or {}
    redirects = read_yaml(source / "content/redirects.yml") or {}
    if prepared is None:
        maps = navigation_maps(source)
        prepared = {}
        for path in article_files(source / "content/articles"):
            meta, body = read_article(path)
            prepared[meta["id"]] = (meta, path, article_ast(meta, body, events=article_events(meta, path),
                                                           map_topics=maps.get(meta["id"])))
    articles = {}
    incoming = defaultdict(set)
    relationships = set()
    for meta, path, ast in prepared.values():
        math, citations = set(), set()
        for node in nodes(ast):
            if node.get("t") in ("Link", "Image"):
                target = node["c"][2]
                target[0], dest = resolve_link(
                    target[0], path, source, repository_url, repository_branch,
                    image=node["t"] == "Image")
                if dest is not None:
                    incoming[dest].add(meta["id"])
                    relationships.add((meta["id"], dest, "reference"))
            elif node.get("t") == "Math":
                math.add(node["c"][1])
            elif node.get("t") == "Cite":
                citations.update(c["citationId"] for c in node["c"][0])
        for dest in meta.get("prerequisites", []):
            incoming[dest].add(meta["id"])
            relationships.add((meta["id"], dest, "prerequisite"))
        articles[meta["id"]] = (meta, path, ast, math, citations)
    # Canonical published article IDs only; never include generated indexes or redirects.
    (out / "random-articles.json").write_text(
        json.dumps(sorted(articles), ensure_ascii=False) + "\n", encoding="utf-8")
    topic_members = defaultdict(set)
    for aid, (meta, *_) in articles.items():
        for tag in meta.get("tags", []):
            if tag.strip():
                topic_members[tag].add(aid)
    if len({tag_id(tag) for tag in topic_members}) != len(topic_members):
        raise ValueError("Topic tag URL collision")
    events, histories = ([], {}) if fixture else collect(ROOT, repository_branch)
    stage_history(out, articles, repository_url, events)
    if set(incoming) - set(articles):
        raise ValueError(f"Missing referenced articles: {set(incoming) - set(articles)}")
    navigation = read_yaml(source / "content/navigation.yml") or {}
    graph_groups = []
    graph_overviews = []
    for collection in navigation.get("collections", []):
        if collection.get("overview") in articles:
            graph_overviews.append(collection["overview"])
        for topic in collection["topics"]:
            members = [aid for aid in topic["articles"] if aid in articles]
            if members:
                graph_groups.append({"title": f'{collection["title"]} / {topic["title"]}', "members": members})
    graph = {
        "nodes": [{"id": aid, "title": m["title"], "summary": m["summary"], "kind": KINDS[m["kind"]], "domains": sorted({d.split("/")[0] for d in m["domains"]}),
                   "url": f"knowledge/{aid}/index.html"} for aid, (m, *_) in articles.items()],
        "groups": graph_groups,
        "overviews": list(dict.fromkeys(graph_overviews)),
        "edges": [{"source": a, "target": b, "type": kind} for a, b, kind in sorted(relationships) if a != b],
        "domains": {d: taxonomy[d]["title"] for d in sorted(taxonomy) if "/" not in d},
    }
    bibliography = sorted((source / "references").glob("*.bib"))
    if bibliography:
        (out / "bibliography.bib").write_text(
            "\n\n".join(p.read_text(encoding="utf-8").strip() for p in bibliography) + "\n",
            encoding="utf-8")
        config = read_yaml(out / "_quarto.yml")
        config["bibliography"] = "bibliography.bib"
        (out / "_quarto.yml").write_text(dump_yaml(config), encoding="utf-8")

    def article_link(aid, prefix="../"):
        return link(articles[aid][0]["title"], f"{prefix}{aid}/index.qmd")

    def listing(ids, prefix, *, ordered=False):
        return "\n".join("- " + article_link(aid, prefix) + " — " +
                         md_text(articles[aid][0]["summary"])
                         for aid in (ids if ordered else sorted(ids))) or "記事は準備中です。"

    sections = []
    featured = set()
    for collection in navigation.get("collections", []):
        topics = []
        overview = collection.get("overview")
        if overview in articles:
            featured.add(overview)
            topics.extend(["まずは " + article_link(overview, "../knowledge/") + " から全体像をつかむ。", ""])
        for topic in collection["topics"]:
            ids = [aid for aid in topic["articles"] if aid in articles]
            if not ids:
                continue
            featured.update(ids)
            topics.extend(["### " + md_text(topic["title"]), "", md_text(topic["description"]),
                           "", listing(ids, "../knowledge/", ordered=True), ""])
        if topics:
            sections.extend(["## " + md_text(collection["title"]), "",
                             md_text(collection["description"]), "", *topics])
    remaining = set(articles) - featured
    if remaining:
        sections.extend(["## " + ("そのほかの知識" if featured else "読み始める"),
                         "", listing(remaining, "../knowledge/"), ""])
    if not sections:
        sections.extend(["知識記事は準備中です。", ""])
    write_page(out / "collections/index.qmd", {"title": "知識体系をたどる"},
               "関心のあるテーマから読み始め、関連する原理や研究へ進めます。読む順番は自由です。\n\n"
               + "\n".join(sections))

    # Bound the landing page independently of article and domain counts.
    root_domains = [d for d in sorted(taxonomy) if "/" not in d
                    and any(any(ad == d or ad.startswith(d + "/") for ad in m["domains"])
                            for m, *_ in articles.values())]
    with (out / "index.qmd").open("a", encoding="utf-8") as f:
        f.write("\n")
        if root_domains:
            examples = " · ".join(link(taxonomy[d]["title"], "domains/" + d + "/index.qmd")
                                  for d in root_domains[:4])
            if len(root_domains) > 4:
                examples += " · ほか"
            f.write(link("分野から探す", "domains/index.qmd") + "：" + examples + "\n\n")
        if not articles:
            f.write("知識記事は準備中です。\n\n")
        if articles:
            payload = escape(json.dumps(graph, ensure_ascii=False), quote=True)
            f.write("\n```{=html}\n" + f'<div id="knowledge-graph" data-graph="{payload}" hidden></div>' + "\n<script src='knowledge-graph-layout.js' defer></script>\n<script src='knowledge-graph.js' defer></script>\n```\n\n")
        f.write(link("NEPOBOKについて", "about/index.qmd") + "\n")
        f.write("\n\n```{=html}\n<script src='random-article.js' defer></script>\n```\n")
    write_page(out / "articles/index.qmd", {"title": "全記事一覧", "toc": False},
               f"全 {len(articles)} 件の知識記事。検索や分類も利用できます。\n\n"
               + listing(articles, "../knowledge/")
               + "\n\n## 絞り込み\n\n"
               + "- " + link("分野", "../domains/index.qmd") + "\n"
               + "- " + link("記事種別", "../kinds/index.qmd")
               + ("\n- " + link("トピックタグ", "../tags/index.qmd") if topic_members else ""))

    work_records = {}
    for key in sorted({key for meta, *_ in articles.values()
                       for key in meta.get("reviewed_works", [])}):
        record_path = source / "references" / (key + ".bib")
        work_records[key] = reviewed_work_record(record_path.read_text(encoding="utf-8"), key)

    for aid, (meta, path, ast, math, citations) in articles.items():
        dest = out / "knowledge" / aid
        dest.mkdir(parents=True)
        if (path.parent / "figures").is_dir():
            shutil.copytree(path.parent / "figures", dest / "figures")
        for domain in meta["domains"]:
            if domain not in taxonomy:
                raise ValueError(f"Unknown domain: {domain}")
        if meta["kind"] not in KINDS:
            raise ValueError(f"Unknown kind: {meta['kind']}")
        # Only allowed display metadata goes into the generated front matter;
        # source metadata must not override Quarto execution or project options.
        generated = {"title": meta["title"], "description": meta["summary"]}
        old_ids = sorted(old for old, new in redirects.items() if new == aid)
        if old_ids:
            generated["aliases"] = [f"/knowledge/{old}/index.html" for old in old_ids]
        if meta["kind"] == "work":
            keys = meta["reviewed_works"]
            # Replace the generated short-citation paragraph, not the canonical body.
            # Preserve selected references in the normal end bibliography via nocite.
            work = "\n\n".join(reviewed_work_markdown(work_records[key]) for key in keys)
            ast = {**ast, "blocks": parse_fragments([work])[0] + ast["blocks"][1:]}
            generated["nocite"] = " ".join(f"@{key}" for key in keys)
        body = pandoc(["-f", "json", "-t", "markdown", "--wrap=none"],
                      json.dumps(ast, ensure_ascii=False))
        # Preserve normal body semantics; Quarto handles citations, figures and math.
        random_button = (
            "```{=html}\n"
            f'<button type="button" id="nepobok-random-article" class="btn btn-outline-primary nepobok-random-nav" '
            f'data-current-article="{escape(aid, quote=True)}" title="別の公開記事をランダムに読む" lang="en" hidden disabled>Surprise me!</button>\n'
            "<script src='../../random-article.js' defer></script>\n```")
        feedback_url = article_feedback_url(repository_url, site_url, aid, meta["title"])
        feedback_link = (
            "```{=html}\n"
            f'<a class="btn btn-outline-primary nepobok-article-feedback" href="{escape(feedback_url, quote=True)}">'
            '訂正・提案</a>\n```')
        sections = [article_classification(meta, taxonomy), "", random_button, "", feedback_link, "", body.rstrip(), "",
                    "::: {.nepobok-article-meta}", ""]
        if meta.get("prerequisites"):
            sections.extend(["", "## 前提知識", ""] +
                            ["- " + article_link(a) for a in meta["prerequisites"]])
        if incoming[aid] - {aid}:
            sections.extend(["", "## この知識を参照する記事", ""] +
                            ["- " + article_link(a) for a in sorted(incoming[aid] - {aid})])
        sections.extend(["", provenance(meta), "", article_history(histories.get(aid, []), articles, repository_url), "", ":::"])
        # Quarto 1.8 indexes hidden elements with this class in the page-level
        # search record. Raw HTML prevents Pandoc from interpreting TeX or keys
        # as visible markup. Escape all source-derived values.
        terms = list(meta.get("aliases", [])) + list(meta.get("tags", []))
        terms += sorted(math) + sorted(citations)
        if terms:
            sections.extend(["", "```{=html}",
                             '<div class="quarto-include-in-search-index" hidden aria-hidden="true">',
                             " ".join(escape(term) for term in dict.fromkeys(terms)),
                             "</div>", "```"])
        if fixture:
            sections[:0] = ["> 検証用サンプル（公開知識の正本ではありません）。", ""]
        write_page(dest / "index.qmd", generated, "\n".join(sections))
    for old, new in redirects.items():
        if not ID.fullmatch(old) or old in articles or new not in articles:
            raise ValueError(f"Invalid redirect: {old} -> {new}")
    for domain, data in sorted(taxonomy.items()):
        parts = domain.split("/")
        if not all(ID.fullmatch(part) for part in parts):
            raise ValueError(f"Invalid taxonomy key: {domain}")
        if len(parts) > 1 and "/".join(parts[:-1]) not in taxonomy:
            raise ValueError(f"Missing parent domain: {domain}")
        prefix = "../" * (len(parts) + 1) + "knowledge/"
        ids = [aid for aid, (m, *_) in articles.items()
               if any(d == domain or d.startswith(domain + "/") for d in m["domains"])]
        children = [d for d in sorted(taxonomy) if d.rpartition("/")[0] == domain
                    and any(any(ad == d or ad.startswith(d + "/") for ad in m["domains"])
                            for m, *_ in articles.values())]
        child_links = ["- " + link(taxonomy[d]["title"], d.rsplit("/", 1)[-1] + "/index.qmd")
                       for d in children]
        write_page(out / "domains" / domain / "index.qmd", {"title": data["title"]},
                   ("## 下位分野\n\n" + "\n".join(child_links) + "\n\n" if children else "") +
                   "## 記事\n\n" + listing(ids, prefix))
    write_page(out / "domains/index.qmd", {"title": "分野から探す"},
               "\n".join("- " + link(taxonomy[d]["title"], d + "/index.qmd")
                         for d in root_domains) or "分野は準備中です。")
    for kind, label in KINDS.items():
        write_page(out / "kinds" / kind / "index.qmd", {"title": label},
                   listing([aid for aid, (m, *_) in articles.items() if m["kind"] == kind],
                           "../../knowledge/"))
    write_page(out / "kinds/index.qmd", {"title": "記事種別から探す"},
               "\n".join("- " + link(label, kind + "/index.qmd") for kind, label in KINDS.items()
                         if any(m["kind"] == kind for m, *_ in articles.values()))
               or "記事は準備中です。")
    for tag, members in sorted(topic_members.items()):
        write_page(out / "tags" / tag_id(tag) / "index.qmd",
                   {"title": tag, "toc": False},
                   listing(members, "../../knowledge/"))
    write_page(out / "tags/index.qmd", {"title": "トピックタグから探す", "toc": False},
               "\n".join("- " + link(tag, tag_id(tag) + "/index.qmd") + f"（{len(members)}件）"
                         for tag, members in sorted(topic_members.items())) or "タグは準備中です。")
    if fixture:
        with (out / "index.qmd").open("a", encoding="utf-8") as f:
            f.write("\n> 検証用サイトです。正式な公開サイトではありません。\n")
    print(f"Prepared {len(articles)} articles: {out.relative_to(ROOT)}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fixture", action="store_true", help="use test content, never publish")
    args = parser.parse_args()
    stage(FIXTURE if args.fixture else ROOT, BUILD / ("fixture" if args.fixture else "site"),
          args.fixture)


if __name__ == "__main__":
    main()
