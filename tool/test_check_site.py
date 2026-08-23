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


def edit_all(root: Path, rel: str, old: str, new: str) -> None:
    """Some rules only fail once every instance is gone — a page keeps its
    route to deletion if one of two mailto links survives — so those cases
    have to remove all of them rather than the first."""
    path = root / rel
    text = path.read_text(encoding="utf-8")
    if old not in text:
        raise AssertionError(f"fixture text not found in {rel}: {old!r}")
    path.write_text(text.replace(old, new), encoding="utf-8")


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

    # ------------------------------------------------------------------
    # The account and data page. Every case below is a way the Play Data
    # safety declaration could be broken by an edit that looks harmless
    # here and only surfaces later as a rejected Android release.
    # ------------------------------------------------------------------
    (
        "an account page with no email route is caught",
        lambda r: edit_all(r, "public/profile.html", 'href="mailto:',
                           'href="https://example.invalid/?to='),
        "way to ask for deletion",
    ),
    (
        "an account page that only hides the address in a link is caught",
        lambda r: edit_all(r, "public/profile.html",
                           ">larabailen.usa@gmail.com</a>", ">Email us</a>"),
        "appears only inside an href",
    ),
    (
        "an account page that stops saying deletion is final is caught",
        lambda r: edit_all(r, "public/profile.html", "cannot be undone", "is what it is"),
        "does not say deletion cannot be undone",
    ),
    (
        "an account page hidden from search is caught",
        lambda r: edit(r, "public/profile.html", '<meta name="theme-color"',
                       '<meta name="robots" content="noindex">\n<meta name="theme-color"'),
        "has to stay findable",
    ),
    (
        "an account page the homepage no longer links to is caught",
        lambda r: edit(r, "public/index.html",
                       '<a href="/profile.html">Account and data</a>',
                       "Account and data"),
        "does not link to /profile.html",
    ),
    (
        "an account page missing its meta description is caught",
        lambda r: edit(r, "public/profile.html", '<meta name="description"',
                       '<meta name="descriptionx"'),
        'missing <meta name="description">',
    ),
    (
        "an account page canonicalised to the wrong URL is caught",
        lambda r: edit(r, "public/profile.html",
                       '<link rel="canonical" href="https://uractor.com/profile.html">',
                       '<link rel="canonical" href="https://uractor.com/">'),
        "no <link rel=canonical> pointing at https://uractor.com/profile.html",
    ),
    (
        "a broken og:image away from the homepage is caught",
        lambda r: edit(r, "public/profile.html",
                       'content="https://uractor.com/assets/mark-512.png"',
                       'content="https://uractor.com/assets/gone.png"'),
        "og:image points at",
    ),
    (
        "broken JSON-LD away from the homepage is caught",
        lambda r: edit(r, "public/profile.html", '"@type": "WebPage"', '"@type" "WebPage"'),
        "JSON-LD does not parse",
    ),
    (
        "a page missing from the sitemap is caught",
        lambda r: edit(r, "public/sitemap.xml",
                       "  <url>\n"
                       "    <loc>https://uractor.com/profile.html</loc>\n"
                       "    <changefreq>yearly</changefreq>\n"
                       "    <priority>0.5</priority>\n"
                       "  </url>\n",
                       ""),
        "is not listed",
    ),
    (
        "a sitemap entry pointing nowhere is caught",
        lambda r: edit(r, "public/sitemap.xml", "https://uractor.com/profile.html",
                       "https://uractor.com/gone.html"),
        "does not exist in public/",
    ),
    (
        "clean URLs being turned back on is caught",
        lambda r: edit(r, "firebase.json", '"cleanUrls": false', '"cleanUrls": true'),
        "301s /profile.html",
    ),

    # ------------------------------------------------------------------
    # The privacy policy. Play declares this URL too, and rejected a
    # release when it 404ed. Beyond answering, the page is the only place
    # the app's third-party disclosures are written down — so the cases
    # below cover both halves: that it stays reachable, and that it keeps
    # saying what the app actually does.
    # ------------------------------------------------------------------
    (
        "a deleted privacy policy is caught",
        lambda r: (r / "public" / "privacy.html").unlink(),
        "is missing",
    ),
    (
        "a privacy policy that stops naming OpenAI is caught",
        lambda r: edit_all(r, "public/privacy.html", "OpenAI", "a recommendation provider"),
        "no longer names OpenAI",
    ),
    (
        "a privacy policy that stops naming TMDB is caught",
        lambda r: edit_all(r, "public/privacy.html", "TMDB", "a metadata provider"),
        "no longer names TMDB",
    ),
    (
        "a privacy policy with no contact route is caught",
        lambda r: edit_all(r, "public/privacy.html", 'href="mailto:',
                           'href="https://example.invalid/?to='),
        "the address those requests go to",
    ),
    (
        "a privacy policy that only hides the address in a link is caught",
        lambda r: (
            edit_all(r, "public/privacy.html", ">larabailen.usa@gmail.com</a>", ">Email us</a>"),
            edit(r, "public/privacy.html",
                 "Lara Bailen Boluda · larabailen.usa@gmail.com · Last updated",
                 "Lara Bailen Boluda · Last updated"),
        ),
        "appears only inside an href",
    ),
    (
        "an undated privacy policy is caught",
        lambda r: edit_all(r, "public/privacy.html", "Last updated", "Revised"),
        "carries no 'last updated' date",
    ),
    (
        "a privacy policy that no longer reaches the deletion page is caught",
        lambda r: edit_all(r, "public/privacy.html", 'href="/profile.html"', 'href="/"'),
        "does not link to /profile.html",
    ),
    (
        "a privacy policy hidden from search is caught",
        lambda r: edit(r, "public/privacy.html", '<meta name="theme-color"',
                       '<meta name="robots" content="noindex">\n<meta name="theme-color"'),
        "has to stay findable",
    ),
    (
        "a privacy policy the homepage no longer links to is caught",
        lambda r: edit(r, "public/index.html",
                       '<a href="/privacy.html">Privacy policy</a>',
                       "Privacy policy"),
        "does not link to /privacy.html",
    ),
    (
        "a privacy policy canonicalised to the wrong URL is caught",
        lambda r: edit(r, "public/privacy.html",
                       '<link rel="canonical" href="https://uractor.com/privacy.html">',
                       '<link rel="canonical" href="https://uractor.com/">'),
        "no <link rel=canonical> pointing at https://uractor.com/privacy.html",
    ),
    (
        "a privacy policy missing from the sitemap is caught",
        lambda r: edit(r, "public/sitemap.xml",
                       "  <url>\n"
                       "    <loc>https://uractor.com/privacy.html</loc>\n"
                       "    <changefreq>yearly</changefreq>\n"
                       "    <priority>0.5</priority>\n"
                       "  </url>\n",
                       ""),
        "is not listed",
    ),

    # The metadata and canonical rules default to the strict list rather
    # than to an empty one, so a page added later is guarded from the day
    # it lands. That is invisible on the pages that already exist — this
    # is the case that proves it, and it would have passed the old gate.
    (
        "a new page carrying no metadata at all is caught",
        lambda r: (r / "public" / "new.html").write_text(
            "<!doctype html><html lang=en><head><title>x</title></head>"
            "<body><h1>x</h1></body></html>", encoding="utf-8"),
        'missing <meta name="description">',
    ),
    (
        "a new page canonicalised nowhere is caught",
        lambda r: (r / "public" / "new.html").write_text(
            "<!doctype html><html lang=en><head><title>x</title></head>"
            "<body><h1>x</h1></body></html>", encoding="utf-8"),
        "no <link rel=canonical> pointing at https://uractor.com/new.html",
    ),

    # ------------------------------------------------------------------
    # Extensionless URLs. /privacy and /profile answer through rewrites,
    # which keep the declared .html URLs answering 200 themselves. The
    # cases below cover both ways that arrangement can be broken: losing
    # the rewrite, and "improving" it into a redirect.
    # ------------------------------------------------------------------
    (
        "a missing rewrite for /privacy is caught",
        lambda r: edit(r, "firebase.json",
                       '      { "source": "/privacy", "destination": "/privacy.html" },\n',
                       ""),
        "no rewrite for /privacy",
    ),
    (
        "a missing rewrite for /profile is caught",
        lambda r: edit(r, "firebase.json",
                       '      { "source": "/privacy", "destination": "/privacy.html" },\n'
                       '      { "source": "/profile", "destination": "/profile.html" }\n',
                       '      { "source": "/privacy", "destination": "/privacy.html" }\n'),
        "no rewrite for /profile",
    ),
    (
        "a rewrite pointing at the wrong page is caught",
        lambda r: edit(r, "firebase.json",
                       '{ "source": "/privacy", "destination": "/privacy.html" }',
                       '{ "source": "/privacy", "destination": "/index.html" }'),
        "expected '/privacy.html'",
    ),
    (
        "redirecting the declared privacy URL away is caught",
        lambda r: edit(r, "firebase.json",
                       '    "rewrites": [',
                       '    "redirects": [\n'
                       '      { "source": "/privacy.html", "destination": "/privacy", "type": 301 }\n'
                       '    ],\n'
                       '    "rewrites": ['),
        "redirects /privacy.html",
    ),
    (
        "redirecting the declared account URL away is caught",
        lambda r: edit(r, "firebase.json",
                       '    "rewrites": [',
                       '    "redirects": [\n'
                       '      { "source": "/profile.html", "destination": "/profile", "type": 301 }\n'
                       '    ],\n'
                       '    "rewrites": ['),
        "redirects /profile.html",
    ),
    (
        "redirecting the extensionless URL away is caught",
        lambda r: edit(r, "firebase.json",
                       '    "rewrites": [',
                       '    "redirects": [\n'
                       '      { "source": "/privacy", "destination": "/privacy.html", "type": 301 }\n'
                       '    ],\n'
                       '    "rewrites": ['),
        "redirects /privacy",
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
