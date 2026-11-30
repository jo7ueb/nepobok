# SPDX-License-Identifier: GPL-3.0-or-later
"""One local Pandoc Lua interpreter per Python process, with independent documents."""
import atexit
import json
import subprocess
from pathlib import Path
from time import perf_counter

PANDOC_STATS = {"starts": 0, "calls": 0, "seconds": 0.0}
_process = None


def close():
    global _process
    if _process is None:
        return
    process, _process = _process, None
    process.stdin.close()
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        process.kill()
        process.wait()
    finally:
        process.stdout.close()


atexit.register(close)


def pandoc(args, value):
    global _process
    if args[:1] != ["-f"] or args[2:3] != ["-t"] or args[4:] not in ([], ["--wrap=none"]):
        raise ValueError(f"Unsupported Pandoc arguments: {args}")
    start = perf_counter()
    PANDOC_STATS["calls"] += 1
    try:
        if _process is None:
            script = Path(__file__).with_name("pandoc_session.lua")
            _process = subprocess.Popen(
                ["quarto", "pandoc", "lua", "-E", str(script)],
                stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                text=True, encoding="utf-8", bufsize=1)
            PANDOC_STATS["starts"] += 1
        request = {"reader": args[1], "writer": args[3], "value": value,
                   "no_wrap": bool(args[4:])}
        _process.stdin.write(json.dumps(request, ensure_ascii=False) + "\n")
        _process.stdin.flush()
        line = _process.stdout.readline()
        if not line:
            raise RuntimeError(f"Pandoc interpreter exited unexpectedly (status {_process.poll()})")
        response = json.loads(line)
        if "error" in response:
            raise ValueError(f"Pandoc {args[1]} -> {args[3]}: {response['error']}")
        return response["result"]
    finally:
        PANDOC_STATS["seconds"] += perf_counter() - start
