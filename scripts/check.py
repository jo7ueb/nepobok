# SPDX-License-Identifier: GPL-3.0-or-later
"""Run all quality gates, sharing validated source ASTs with site generation."""
import subprocess
import sys
from contextlib import contextmanager
from time import perf_counter

from prepare_site import ROOT, FIXTURE, BUILD, PANDOC_STATS, stage
from validate import source, rendered


@contextmanager
def timed(label):
    start = perf_counter()
    calls, seconds = PANDOC_STATS["calls"], PANDOC_STATS["seconds"]
    print(f"[check] START {label}", flush=True)
    try:
        yield
    finally:
        print(f"[check] END {label}: {perf_counter()-start:.2f}s; "
              f"Pandoc calls={PANDOC_STATS['calls']-calls}, "
              f"Pandoc seconds={PANDOC_STATS['seconds']-seconds:.2f}", flush=True)


def main():
    with timed("total"):
        # Same three suites as make test, without starting a second container.
        with timed("unit tests (separate process)"):
            for pattern in ("test_change_history.py", "test_review_summary.py", "test_article_contracts.py"):
                subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", "scripts", "-p", pattern],
                               cwd=ROOT, check=True)
        for root, name in ((FIXTURE, "fixture"), (ROOT, "site")):
            out = BUILD / name
            with timed(f"{name}: source validation and AST preparation"):
                prepared = source(root)
            with timed(f"{name}: stage validated ASTs"):
                stage(root, out, fixture=(name == "fixture"), prepared=prepared)
            with timed(f"{name}: Quarto render"):
                subprocess.run(["quarto", "render"], cwd=out, check=True)
            if name == "fixture":
                with timed("fixture: acceptance tests"):
                    subprocess.run([sys.executable, "scripts/check_fixture.py"], cwd=ROOT, check=True)
            with timed(f"{name}: rendered link validation"):
                rendered((out / "_site").resolve())


if __name__ == "__main__":
    main()
