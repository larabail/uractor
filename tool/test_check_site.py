#!/usr/bin/env python3
"""Prove that check_site.py fails when it should.

A gate that only ever passes is indistinguishable from no gate at all. Each
case here takes a copy of the real site, breaks exactly one thing, and
asserts the checker notices — and that it names the problem, so a red build
tells you what to fix rather than only that something is wrong.

    python3 tool/test_check_site.py
"""

from __future__ import annotations

import io
import shutil
import sys
import tempfile
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_site  # noqa: E402

REPO = Path(__file__).resolve().parent.parent


def run(root: Path) -> tuple[int, str]:
    out, err = io.StringIO(), io.StringIO()
    with redirect_stdout(out), redirect_stderr(err):
        code = check_site.main([str(root)])
    return code, out.getvalue() + err.getvalue()


def sandbox() -> Path:
    tmp = Path(tempfile.mkdtemp(prefix="uractor-check-"))
    for item in ("public", "firebase.json", ".firebaserc"):
        src = REPO / item
        dst = tmp / item
        if src.is_dir():
            shutil.copytree(src, dst)
        else:
            shutil.copy2(src, dst)
    return tmp


def edit(root: Path, rel: str, old: str, new: str) -> None:
    path = root / rel
    text = path.read_text(encoding="utf-8")
    if old not in text:
        raise AssertionError(f"fixture text not found in {rel}: {old!r}")
    path.write_text(text.replace(old, new, 1), encoding="utf-8")


# Fixtures are assembled at runtime rather than written out. A test file that
# contains a literal key marker trips this repository's own scanner, every
# other scanner in the ecosystem, and GitHub secret scanning — all to store a
# string that was never a credential.
FAKE_PEM = "-----BEGIN " + "PRIVATE KEY" + "-----\nMIIEvQ\n-----END " + "PRIVATE KEY" + "-----\n"
FAKE_GOOGLE = "key = " + "AIza" + "B" * 35 + "\n"
FAKE_OPENAI = "sk" + "-" + "a" * 40 + "\n"


CASES: list[tuple[str, object, str]] = [
    (
        "an executable script is rejected",
        lambda r: edit(r, "public/index.html", "</head>", '<script src="/app.js"></script></head>'),
        "executable <script>",
    ),
    (
        "an inline script is rejected",
        lambda r: edit(r, "public/index.html", "</head>", "<script>console.log(1)</script></head>"),
        "executable <script>",
    ),
    (
        "a skipped heading level is caught",
        lambda r: edit(r, "public/index.html", "<h2>The premise</h2>", "<h4>The premise</h4>"),
        "heading level jumps",
    ),
    (
        "a missing alt attribute is caught",
        lambda r: edit(r, "public/index.html", '<img src="/assets/mark-512.png" alt="UrActor"', '<img src="/assets/mark-512.png"'),
        "has no alt attribute",
    ),
    (
        "a link to a missing asset is caught",
        lambda r: edit(r, "public/index.html", 'src="/assets/mark-512.png"', 'src="/assets/does-not-exist.png"'),
        "does not exist in public/",
    ),
    (
        "a broken og:image is caught",
        lambda r: edit(r, "public/index.html", "https://uractor.com/assets/mark-512.png", "https://uractor.com/assets/gone.png"),
        "og:image points at",
    ),
    (
        "a dangling in-page anchor is caught",
        lambda r: edit(r, "public/index.html", 'href="#premise"', 'href="#nowhere"'),
        "has no matching id",
    ),
    (
        "a second h1 is caught",
        lambda r: edit(r, "public/index.html", "<h2>The premise</h2>", "<h1>The premise</h1>"),
        "expected exactly one <h1>",
    ),
    (
        "unbalanced markup is caught",
        lambda r: edit(r, "public/index.html", "</main>", ""),
        "never closed",
    ),
    (
        "a missing meta description is caught",
        lambda r: edit(r, "public/index.html", '<meta name="description"', '<meta name="descriptionx"'),
        'missing <meta name="description">',
    ),
    (
        "broken JSON-LD is caught",
        lambda r: edit(r, "public/index.html", '"@type": "SoftwareApplication"', '"@type": "Widget"'),
        "expected SoftwareApplication",
    ),
    (
        "a 404 that lost its noindex is caught",
        lambda r: edit(r, "public/404.html", '<meta name="robots" content="noindex">', ""),
        "noindex",
    ),
    (
        "an unbalanced stylesheet is caught",
        lambda r: edit(r, "public/styles.css", "}", "", ),
        "unbalanced braces",
    ),
    (
        "an undefined custom property is caught",
        lambda r: edit(r, "public/styles.css", "var(--gold)", "var(--nonexistent)"),
        "never defines it",
    ),
    (
        "a broken hosting config is caught",
        lambda r: edit(r, "firebase.json", '"public": "public"', '"public": "dist"'),
        "expected 'public'",
    ),
    (
        "the wrong Firebase project is caught",
        lambda r: edit(r, ".firebaserc", "actordb-cf981", "some-other-project"),
        "not actordb-cf981",
    ),
    (
        "a new-tab link without rel=noopener is caught",
        lambda r: edit(r, "public/index.html",
                       '<a class="go" href="https://downloads.uractor.com" target="_blank" rel="noopener">',
                       '<a class="go" href="https://downloads.uractor.com" target="_blank">'),
        'without rel="noopener"',
    ),
    (
        "a new-tab link that does not announce itself is caught",
        lambda r: edit(r, "public/index.html",
                       'Download →<span class="vh"> (opens in a new tab)</span>',
                       "Download →"),
        "opens a new tab without saying so",
    ),
    (
        "a committed private key is caught",
        lambda r: (r / "public" / "leak.txt").write_text(FAKE_PEM),
        "committed secret",
    ),
    (
        "a committed Google API key is caught",
        lambda r: (r / "public" / "leak.txt").write_text(FAKE_GOOGLE),
        "committed secret",
    ),
    (
        "a committed OpenAI key is caught",
        lambda r: (r / "public" / "leak.txt").write_text(FAKE_OPENAI),
        "committed secret",
    ),
    (
        "a secret in a Python file is caught",
        lambda r: (r / "deploy_helper.py").write_text("TOKEN = " + repr("ghp_" + "z" * 36) + "\n"),
        "committed secret",
    ),
]


def main() -> int:
    # The real tree must pass, or every negative case below proves nothing.
    code, output = run(REPO)
    if code != 0:
        print("the checked-in site does not pass its own checks:\n" + output, file=sys.stderr)
        return 1
    print("baseline: the real site passes")

    passed = failed = 0
    for name, break_it, expected in CASES:
        root = sandbox()
        try:
            break_it(root)
            code, output = run(root)
            if code == 0:
                print(f"  FAIL  {name}: checker still passed")
                failed += 1
            elif expected not in output:
                print(f"  FAIL  {name}: failed, but never mentioned {expected!r}")
                print(f"        got: {output.strip()[:300]}")
                failed += 1
            else:
                print(f"  ok    {name}")
                passed += 1
        finally:
            shutil.rmtree(root, ignore_errors=True)

    print(f"\n{passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
