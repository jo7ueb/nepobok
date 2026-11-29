# SPDX-License-Identifier: GPL-3.0-or-later
"""Exercise image preparation without a registry or Docker daemon."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().with_name("prepare-image.sh")
FAKE = r'''#!/usr/bin/env python3
import json, os, sys
from pathlib import Path
state_path = Path("state.json")
state = json.loads(state_path.read_text()) if state_path.exists() else {}
args = sys.argv[1:]
with open("calls.jsonl", "a") as log:
    log.write(json.dumps(args) + "\n")
if args[:2] == ["image", "inspect"]:
    value = state.get(args[-1])
    if value is None:
        sys.exit(1)
    print(value)
elif args[0] == "pull":
    tag = args[-1]
    behavior = os.environ.get("FAKE_PULL", "miss")
    if behavior == "hit":
        state[tag] = "amd64 " + tag.rsplit("-", 1)[1]
    elif behavior == "mismatch":
        state[tag] = "amd64 wrong"
    else:
        print("manifest unknown" if behavior == "miss" else "network timeout", file=sys.stderr)
        sys.exit(1)
elif args[0] == "build":
    key = next(a.split("=", 1)[1] for a in args if a.startswith("info.nepobok.image-input="))
    arch = args[args.index("--platform")+1].split("/")[1]
    state[args[args.index("--tag")+1]] = arch + " " + key
elif args[0] == "tag":
    state[args[2]] = state[args[1]]
elif args[0] == "push":
    if os.environ.get("FAKE_PUSH_FAIL"):
        sys.exit(1)
else:
    sys.exit(2)
state_path.write_text(json.dumps(state))
'''


class PrepareImage(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        (self.root / "scripts").mkdir()
        for file in ("Dockerfile", "Dockerfile.deploy", ".dockerignore", "scripts/requirements.txt"):
            (self.root / file).write_text(file)
        self.docker = self.root / "fake-docker"
        self.docker.write_text(FAKE)
        self.docker.chmod(0o755)

    def invoke(self, kind="dev", mode="read", pull="miss", arch="amd64", push_fail=False):
        log = self.root / "calls.jsonl"
        log.unlink(missing_ok=True)
        env = dict(os.environ, DOCKER_DEFAULT_PLATFORM="linux/" + arch, FAKE_PULL=pull)
        env.pop("GITHUB_STEP_SUMMARY", None)
        if push_fail:
            env["FAKE_PUSH_FAIL"] = "1"
        else:
            env.pop("FAKE_PUSH_FAIL", None)
        p = subprocess.run(
            ["sh", str(SCRIPT), str(self.docker), kind, kind + ":local", mode],
            cwd=self.root, env=env, text=True, capture_output=True,
        )
        calls = [json.loads(line)[0] for line in log.read_text().splitlines()] if log.exists() else []
        return p, calls

    def expect(self, result, **kwargs):
        p, calls = self.invoke(**kwargs)
        self.assertEqual(p.returncode, 0, p.stderr)
        self.assertIn("result=" + result, p.stdout)
        return calls

    def test_registry_hit_and_repeat(self):
        calls = self.expect("registry-hit", pull="hit")
        self.assertNotIn("build", calls)
        self.assertNotIn("push", calls)
        self.assertNotIn("pull", self.expect("local-hit"))

    def test_read_only_fallback(self):
        calls = self.expect("built-fallback")
        self.assertIn("build", calls)
        self.assertNotIn("push", calls)

    def test_publish_on_missing_manifest(self):
        self.assertIn("push", self.expect("built-published", mode="publish"))

    def test_no_overwrite_on_network_failure(self):
        self.assertNotIn("push", self.expect("built-fallback", mode="publish", pull="error"))

    def test_push_failure(self):
        self.expect("built-push-failed", mode="publish", push_fail=True)

    def test_invalid_registry_image(self):
        p, calls = self.invoke(pull="mismatch")
        self.assertNotEqual(p.returncode, 0)
        self.assertNotIn("build", calls)
        self.assertNotIn("tag", calls)

    def test_independent_inputs_and_article_changes(self):
        self.expect("local-build", mode="local")
        self.expect("local-build", kind="deploy", mode="local")
        (self.root / "article.md").write_text("changed")
        self.expect("local-hit", mode="local")
        (self.root / "scripts/requirements.txt").write_text("changed")
        self.expect("local-build", mode="local")
        self.expect("local-hit", kind="deploy", mode="local")
        (self.root / "Dockerfile.deploy").write_text("changed")
        self.expect("local-build", kind="deploy", mode="local")
        self.expect("local-hit", mode="local")

    def test_platform_change(self):
        self.expect("local-build", mode="local")
        self.expect("local-build", mode="local", arch="arm64")

    def test_missing_input_fails(self):
        (self.root / "scripts/requirements.txt").unlink()
        p, calls = self.invoke()
        self.assertNotEqual(p.returncode, 0)
        self.assertNotIn("build", calls)


if __name__ == "__main__":
    unittest.main()
