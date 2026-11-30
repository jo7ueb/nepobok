# SPDX-License-Identifier: GPL-3.0-or-later
"""Conservative incremental render of already validated, staged Quarto inputs."""
import hashlib
import json
import shutil
import subprocess
from pathlib import Path

from prepare_site import ROOT, BUILD
from validate import rendered


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def manifest(out):
    pages, shared = {}, {}
    for path in sorted(out.rglob("*")):
        if not path.is_file():
            continue
        name = path.relative_to(out)
        if name.parts[0] in ("_site", ".quarto"):
            continue
        if path.suffix == ".qmd":
            # Include page front matter in shared inputs: navigation and
            # cross-document metadata may depend on it.
            raw = path.read_text(encoding="utf-8")
            parts = raw.split("---", 2)
            shared[name.as_posix() + ":metadata"] = (
                hashlib.sha256(parts[1].encode()).hexdigest()
                if len(parts) == 3 and not parts[0] else digest(path))
            pages[name.as_posix()] = digest(path)
        else:
            shared[name.as_posix()] = digest(path)
    shared["toolchain"] = {
        "quarto": subprocess.check_output(["quarto", "--version"], text=True).strip(),
        "inputs": {name: digest(ROOT / name) for name in
                   ("Dockerfile", ".dockerignore", "scripts/requirements.txt", "scripts/render_site.py")}
    }
    return {"pages": pages, "shared": shared}


def verify_output(out, current):
    site = out / "_site"
    for page in current["pages"]:
        if not (site / Path(page).with_suffix(".html")).is_file():
            raise ValueError(f"Missing rendered page: {page}")
    if not (site / "search.json").is_file():
        raise ValueError("Missing Quarto search index")
    rendered(site.resolve())


def render(out, *, incremental=False):
    if not incremental:
        subprocess.run(["quarto", "render"], cwd=out, check=True)
        return
    current = manifest(out)
    cache = BUILD / "render-cache" / out.name
    previous = None
    try:
        previous = json.loads((cache / "manifest.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        pass
    changed = []
    if (isinstance(previous, dict) and previous.get("shared") == current["shared"]
            and isinstance(previous.get("pages"), dict)
            and previous["pages"].keys() == current["pages"].keys()
            and (cache / "_site" / "index.html").is_file()):
        changed = [p for p, h in current["pages"].items() if previous["pages"][p] != h]
        # Separate invocations are cheaper only for a small number of pages.
        if len(changed) <= 8:
            try:
                shutil.copytree(cache / "_site", out / "_site", dirs_exist_ok=True)
                for page in changed:
                    subprocess.run(["quarto", "render", page], cwd=out, check=True)
                verify_output(out, current)
                print(f"[render] incremental: {len(changed)}/{len(current['pages'])} pages", flush=True)
            except (OSError, ValueError, subprocess.CalledProcessError) as exc:
                print(f"[render] incremental failed, full render: {exc}", flush=True)
                shutil.rmtree(out / "_site", ignore_errors=True)
                shutil.rmtree(out / ".quarto", ignore_errors=True)
            else:
                save_cache(cache, out, current)
                return
    print(f"[render] full: {len(current['pages'])} pages", flush=True)
    subprocess.run(["quarto", "render"], cwd=out, check=True)
    verify_output(out, current)
    save_cache(cache, out, current)


def save_cache(cache, out, current):
    # Publish the manifest last. Interrupted copies are never treated as hits.
    shutil.rmtree(cache, ignore_errors=True)
    cache.mkdir(parents=True)
    shutil.copytree(out / "_site", cache / "_site")
    (cache / "manifest.json").write_text(json.dumps(current, sort_keys=True), encoding="utf-8")
