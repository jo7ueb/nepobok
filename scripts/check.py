# SPDX-License-Identifier: GPL-3.0-or-later
"""Run all quality gates, sharing validated source ASTs with site generation."""
import argparse
import subprocess
from render_site import render
import sys
import unittest
from contextlib import contextmanager
from time import perf_counter

from prepare_site import ROOT, FIXTURE, BUILD, PANDOC_STATS, stage
from validate import source, rendered


@contextmanager
def timed(label):
    start = perf_counter()
    starts, calls, seconds = (PANDOC_STATS[k] for k in ("starts", "calls", "seconds"))
    print(f"[check] START {label}", flush=True)
    try:
        yield
    finally:
        print(f"[check] END {label}: {perf_counter()-start:.2f}s; "
              f"Pandoc process starts={PANDOC_STATS['starts']-starts}, "
              f"conversions={PANDOC_STATS['calls']-calls}, "
              f"Pandoc seconds={PANDOC_STATS['seconds']-seconds:.2f}", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--incremental", action="store_true",
                        help="reuse validated output for local/PR builds only")
    parser.add_argument("--site-only", action="store_true",
                        help="validate and render the actual site without tooling regression tests")
    args = parser.parse_args()
    with timed("total"):
        # Use the same interpreter for tests and site preparation.
        if not args.site_only:
            with timed("unit tests"):
                suite = unittest.TestSuite()
                for pattern in ("test_change_history.py", "test_review_summary.py", "test_article_contracts.py"):
                    suite.addTests(unittest.TestLoader().discover(str(ROOT / "scripts"), pattern=pattern))
                if not unittest.TextTestRunner().run(suite).wasSuccessful():
                    raise SystemExit(1)
        targets = ((ROOT, "site"),) if args.site_only else ((FIXTURE, "fixture"), (ROOT, "site"))
        for root, name in targets:
            out = BUILD / name
            with timed(f"{name}: source validation and AST preparation"):
                prepared = source(root)
            with timed(f"{name}: stage validated ASTs"):
                stage(root, out, fixture=(name == "fixture"), prepared=prepared)
            with timed(f"{name}: Quarto render"):
                checked = render(out, incremental=args.incremental and name == "site")
            if name == "fixture":
                with timed("fixture: acceptance tests"):
                    subprocess.run([sys.executable, "scripts/check_fixture.py"], cwd=ROOT, check=True)
            if not checked:
                with timed(f"{name}: rendered link validation"):
                    rendered((out / "_site").resolve())


if __name__ == "__main__":
    main()
