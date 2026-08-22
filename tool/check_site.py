#!/usr/bin/env python3
"""Validate the static site before it is allowed to deploy.

There is no build step here, so "does it compile" has no meaning. What can
still go wrong is a page that deploys perfectly and is broken anyway: an
asset that 404s, a heading level that skips, an image with no alt text, a
stray <script> that quietly abandons the zero-JavaScript rule, or a
credential pasted back into the tree.

One page is checked for more than that. `profile.html` is the account and
data page whose URL is declared in the Play Console Data safety form, and an
Android release is blocked whenever it stops answering or stops saying what
that form promises it says. So the parts of it a reviewer grades — the route
that needs no app, the address in readable text, the statement that deletion
is final, and a link to it from the homepage — are asserted rather than
trusted to survive editing.

Those are the things this checks. It deliberately depends on nothing outside
the standard library, so it runs identically on a laptop and on a runner and
cannot be broken by a dependency it did not pin.

    python3 tool/check_site.py            # from the repo root
    python3 tool/check_site.py <dir>      # against another copy of the tree

Exits non-zero on the first category that fails, printing every failure it
found rather than only the first.
"""

from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

# The account and data page. Its filename is fixed by something outside this
# repository: it is the URL already declared in the Play Console Data safety
# form, and Google rejected an Android release when that URL returned 404.
# Renaming the file does not break this build, it breaks the store listing —
# which is exactly why the name is written down here rather than inferred.
ACCOUNT_PAGE = "profile.html"
ACCOUNT_EMAIL = "larabailen.usa@gmail.com"

# Deletion has to be described as final. Accept the ways a human would
# reasonably write that, and nothing looser.
PERMANENCE_PHRASES = ("cannot be undone", "can not be undone", "can't be undone")

VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "source", "track", "wbr",
}

failures: list[str] = []


def fail(where: str, message: str) -> None:
    failures.append(f"{where}: {message}")


# --------------------------------------------------------------------------
# parsing
# --------------------------------------------------------------------------

class Doc(HTMLParser):
    """Collects just enough structure to answer the questions below."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[tuple[str, tuple[int, int]]] = []
        self.unbalanced: list[str] = []
        self.headings: list[tuple[int, tuple[int, int]]] = []
        self.images: list[dict[str, str | None]] = []
        self.links: list[str] = []
        self.metas: list[dict[str, str | None]] = []
        self.link_tags: list[dict[str, str | None]] = []
        self.scripts: list[dict[str, str | None]] = []
        self.html_attrs: dict[str, str | None] = {}
        self.title: str | None = None
        self.anchors: list[dict] = []
        self._anchor_stack: list[dict] = []
        self._in_title = False
        self._in_script: str | None = None
        self.script_bodies: list[tuple[str | None, str]] = []
        self._text: list[str] = []

    def text(self) -> str:
        """Everything a reader sees, with the markup and the data blocks
        taken out. Used to assert that a page says what it has to say."""
        return " ".join("".join(self._text).split())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag not in VOID:
            self.stack.append((tag, self.getpos()))
        if tag == "html":
            self.html_attrs = a
        elif tag == "title":
            self._in_title = True
        elif tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
            self.headings.append((int(tag[1]), self.getpos()))
        elif tag == "img":
            self.images.append(a)
        elif tag == "meta":
            self.metas.append(a)
        elif tag == "script":
            self.scripts.append(a)
            self._in_script = a.get("type")
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "a":
            record = {"attrs": a, "text": "", "pos": self.getpos()}
            self.anchors.append(record)
            self._anchor_stack.append(record)
        if tag == "link" and a.get("href"):
            self.links.append(a["href"])
        if tag == "link":
            self.link_tags.append(a)
        if tag in ("img", "source") and a.get("src"):
            self.links.append(a["src"])

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag == "script":
            self._in_script = None
        if tag == "a" and self._anchor_stack:
            self._anchor_stack.pop()
        if tag in VOID:
            return
        if not self.stack:
            self.unbalanced.append(f"stray </{tag}> at line {self.getpos()[0]}")
            return
        open_tag, pos = self.stack.pop()
        if open_tag != tag:
            self.unbalanced.append(
                f"</{tag}> at line {self.getpos()[0]} closes <{open_tag}> "
                f"opened at line {pos[0]}"
            )

    def handle_data(self, data):
        if self._in_title:
            self.title = (self.title or "") + data
        if self._in_script is not None:
            self.script_bodies.append((self._in_script, data))
        else:
            self._text.append(data)
        for record in self._anchor_stack:
            record["text"] += data


def parse(path: Path) -> Doc:
    doc = Doc()
    doc.feed(path.read_text(encoding="utf-8"))
    return doc


# --------------------------------------------------------------------------
# checks
# --------------------------------------------------------------------------

def check_structure(name: str, doc: Doc) -> None:
    for problem in doc.unbalanced:
        fail(name, problem)
    for tag, pos in doc.stack:
        fail(name, f"<{tag}> opened at line {pos[0]} is never closed")

    if doc.html_attrs.get("lang") is None:
        fail(name, "<html> has no lang attribute")

    if not doc.title or not doc.title.strip():
        fail(name, "no <title>")


def check_headings(name: str, doc: Doc) -> None:
    levels = [lvl for lvl, _ in doc.headings]
    h1s = levels.count(1)
    if h1s != 1:
        fail(name, f"expected exactly one <h1>, found {h1s}")

    previous = 0
    for level, pos in doc.headings:
        if previous and level > previous + 1:
            fail(
                name,
                f"heading level jumps from h{previous} to h{level} "
                f"at line {pos[0]}",
            )
        previous = level


def check_images(name: str, doc: Doc) -> None:
    for img in doc.images:
        if "alt" not in img:
            fail(name, f"<img src={img.get('src')!r}> has no alt attribute")


def check_no_javascript(name: str, doc: Doc) -> None:
    """The architectural rule: the concept is painted on a document that
    works without scripting. Data blocks are fine; executable ones are not."""
    for script in doc.scripts:
        stype = (script.get("type") or "").lower()
        if stype == "application/ld+json":
            continue
        src = script.get("src")
        detail = f"src={src!r}" if src else f"type={stype or 'text/javascript'!r}"
        fail(name, f"executable <script> found ({detail}) — this site ships no JavaScript")


def check_structured_data(name: str, doc: Doc) -> None:
    """JSON-LD is the one <script> this site allows, on the grounds that it
    executes nothing. That licence comes with an obligation: a block that
    does not parse is worse than none at all, because nothing on the page
    looks wrong until a crawler chokes on it. So every block on every page is
    parsed, and the homepage's is additionally held to being the
    SoftwareApplication that search results are built from."""
    blocks = [body for stype, body in doc.script_bodies
              if (stype or "").lower() == "application/ld+json"]
    if name == "index.html" and not blocks:
        fail(name, "no application/ld+json block")
        return
    for block in blocks:
        try:
            data = json.loads(block)
        except json.JSONDecodeError as exc:
            fail(name, f"JSON-LD does not parse: {exc}")
            continue
        if not isinstance(data, dict) or not data.get("@type"):
            fail(name, "JSON-LD has no @type")
            continue
        if name != "index.html":
            continue
        if data.get("@type") != "SoftwareApplication":
            fail(name, f"JSON-LD @type is {data.get('@type')!r}, expected SoftwareApplication")
        for key in ("name", "url", "downloadUrl", "operatingSystem"):
            if not data.get(key):
                fail(name, f"JSON-LD is missing {key}")


REQUIRED_META = {
    "index.html": [
        ("name", "description"),
        ("property", "og:title"),
        ("property", "og:description"),
        ("property", "og:image"),
        ("property", "og:url"),
        ("name", "theme-color"),
    ],
    ACCOUNT_PAGE: [
        ("name", "description"),
        ("property", "og:title"),
        ("property", "og:description"),
        ("property", "og:image"),
        ("property", "og:url"),
        ("name", "theme-color"),
    ],
    "404.html": [
        ("name", "robots"),
        ("name", "theme-color"),
    ],
}

# Every page that is meant to be indexed states where it really lives. The
# 404 is absent on purpose: it is served under whatever path was missed.
CANONICAL = {
    "index.html": "https://uractor.com/",
    ACCOUNT_PAGE: f"https://uractor.com/{ACCOUNT_PAGE}",
}


def check_meta(name: str, doc: Doc) -> None:
    present = {(k, v) for m in doc.metas for k, v in m.items()
               if k in ("name", "property") and v}
    for attr, value in REQUIRED_META.get(name, []):
        if (attr, value) not in present:
            fail(name, f"missing <meta {attr}=\"{value}\">")

    expected = CANONICAL.get(name)
    if expected:
        declared = [(tag.get("href") or "").strip() for tag in doc.link_tags
                    if (tag.get("rel") or "").strip().lower() == "canonical"]
        if expected not in declared:
            fail(name, f"no <link rel=canonical> pointing at {expected}")

    # og:image is an absolute URL, so it escapes the local-target check
    # elsewhere. A broken one costs nothing at deploy time and everything the
    # first time somebody pastes the link into a chat.
    for meta in doc.metas:
        if meta.get("property") != "og:image":
            continue
        content = (meta.get("content") or "").strip()
        prefix = "https://uractor.com/"
        if not content.startswith(prefix):
            fail(name, f"og:image {content!r} is not an absolute https://uractor.com/ URL")
            continue
        target = PUBLIC / content[len(prefix):]
        if not target.exists():
            fail(name, f"og:image points at {content} which does not exist in public/")

    if name == "404.html":
        robots = [m.get("content", "") for m in doc.metas if m.get("name") == "robots"]
        if not any("noindex" in (r or "") for r in robots):
            fail(name, "404 page is not marked noindex")


def check_account_deletion(name: str, doc: Doc) -> None:
    """The account and data page has a contract with Google Play, not just
    with a reader.

    An Android release was rejected because the URL declared in the Data
    safety form returned 404. Restoring the page fixes that once; these
    assertions are what stop the next edit from quietly breaking it again,
    because the failure mode is invisible here and only shows up weeks later
    as a blocked release.

    Each rule below is something the policy is graded on: a route to deletion
    that needs no app installed and no password remembered, the address in
    text a person can copy, and an unambiguous statement that deletion is
    final.
    """
    if name != ACCOUNT_PAGE:
        return

    mailto = [a for a in doc.anchors
              if (a["attrs"].get("href") or "").strip().lower().startswith("mailto:")]
    if not mailto:
        fail(name, "no mailto: link — somebody who has uninstalled the app, or "
                   "lost the password the in-app route re-authenticates with, "
                   "must still have a way to ask for deletion")
    elif not any(ACCOUNT_EMAIL in (a["attrs"].get("href") or "") for a in mailto):
        fail(name, f"no mailto: link to {ACCOUNT_EMAIL}")

    text = doc.text()
    if ACCOUNT_EMAIL not in text:
        fail(name, f"{ACCOUNT_EMAIL} appears only inside an href — show it as "
                   "text as well, so it can be read and copied without a mail "
                   "client configured")

    if not any(phrase in text.lower() for phrase in PERMANENCE_PHRASES):
        fail(name, "does not say deletion cannot be undone")

    robots = " ".join((m.get("content") or "") for m in doc.metas
                      if (m.get("name") or "").lower() == "robots")
    if "noindex" in robots.lower():
        fail(name, "is marked noindex — the deletion route has to stay findable")


def check_discoverability(docs: dict[str, Doc]) -> None:
    """Play asks that the deletion route be readily discoverable, and an
    orphan page is poor practice whoever is asking. The homepage links to
    it, so that the page is reachable by reading rather than by knowing."""
    index = docs.get("index.html")
    if index is None or ACCOUNT_PAGE not in docs:
        return
    wanted = f"/{ACCOUNT_PAGE}"
    if not any(href.strip().split("?")[0] == wanted for href in index.links):
        fail("index.html", f"does not link to {wanted} — the account and data "
                           "page has to be reachable from the homepage")


# The 404 is deliberately absent from the sitemap: it is served in place of
# a page that does not exist, and inviting a crawler to index it is asking
# for it to be the result somebody clicks.
SITEMAP_EXEMPT = {"404.html"}


def check_sitemap() -> None:
    path = PUBLIC / "sitemap.xml"
    if not path.exists():
        fail("sitemap.xml", "missing")
        return
    try:
        root = ElementTree.fromstring(path.read_text(encoding="utf-8"))
    except ElementTree.ParseError as exc:
        fail("sitemap.xml", f"does not parse: {exc}")
        return

    prefix = "https://uractor.com/"
    locs = [(el.text or "").strip() for el in root.iter()
            if el.tag.rsplit("}", 1)[-1] == "loc"]

    listed: set[str] = set()
    for loc in locs:
        if not loc.startswith(prefix):
            fail("sitemap.xml", f"{loc!r} is not an absolute {prefix} URL")
            continue
        rest = loc[len(prefix):] or "index.html"
        listed.add(rest)
        if not (PUBLIC / rest).exists():
            fail("sitemap.xml", f"lists {loc} which does not exist in public/")

    for page in sorted(PUBLIC.glob("*.html")):
        if page.name in SITEMAP_EXEMPT:
            continue
        if page.name not in listed:
            fail("sitemap.xml", f"{page.name} is not listed — a page nothing "
                                "points at may as well not have deployed")


NEW_TAB_HINT = "opens in a new tab"


def check_new_tab_links(name: str, doc: Doc) -> None:
    """A link that opens a tab has to say so, and must not hand the new
    document a reference back to this one.

    `rel=noopener` is the security half: without it the opened page gets a
    `window.opener` handle and can navigate this tab somewhere else. The
    visually hidden hint is the accessibility half — a tab appearing
    unannounced is disorienting for anyone who is not watching the whole
    viewport, which is the situation of every screen reader user.
    """
    for anchor in doc.anchors:
        attrs = anchor["attrs"]
        if (attrs.get("target") or "").lower() != "_blank":
            continue

        href = attrs.get("href") or "(no href)"
        rel = (attrs.get("rel") or "").lower().split()
        line = anchor["pos"][0]

        if "noopener" not in rel:
            fail(name, f'line {line}: <a href="{href}"> opens a new tab without rel="noopener"')

        if NEW_TAB_HINT not in anchor["text"].lower():
            fail(name, f'line {line}: <a href="{href}"> opens a new tab without saying so '
                       f'(add a .vh span reading "{NEW_TAB_HINT}")')


def check_local_targets(name: str, doc: Doc) -> None:
    """Every root-relative href/src must exist under public/."""
    for href in doc.links:
        href = href.strip()
        if not href or href.startswith(("#", "mailto:", "tel:", "data:")):
            continue
        parsed = urlparse(href)
        if parsed.scheme or parsed.netloc:
            continue  # external, checked separately
        if not href.startswith("/"):
            fail(name, f"relative link {href!r} — use root-relative paths so it survives a move")
            continue
        target = PUBLIC / href.lstrip("/").split("?")[0]
        if not target.exists():
            fail(name, f"{href} does not exist in public/")


def check_anchors(name: str, doc: Doc, raw: str) -> None:
    ids = set(re.findall(r'\bid=["\']([^"\']+)["\']', raw))
    for href in doc.links:
        if href.startswith("#") and len(href) > 1:
            if href[1:] not in ids:
                fail(name, f"in-page link {href} has no matching id")


def check_css(path: Path) -> None:
    css = path.read_text(encoding="utf-8")
    if css.count("{") != css.count("}"):
        fail(path.name, f"unbalanced braces: {css.count('{')} open, {css.count('}')} close")
    for prop in re.findall(r"var\((--[a-z0-9-]+)\)", css):
        if f"{prop}:" not in css:
            fail(path.name, f"uses {prop} but never defines it")


def check_config() -> None:
    for rel in ("firebase.json", ".firebaserc"):
        path = ROOT / rel
        if not path.exists():
            fail(rel, "missing")
            continue
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            fail(rel, f"does not parse: {exc}")
            continue
        if rel == "firebase.json":
            hosting = data.get("hosting")
            if not isinstance(hosting, dict):
                fail(rel, "no hosting block")
                continue
            if hosting.get("public") != "public":
                fail(rel, f"hosting.public is {hosting.get('public')!r}, expected 'public'")
            # cleanUrls looks harmless and is not. Hosting implements it by
            # 301-ing any .html URL to its extensionless form, and
            # /profile.html is the literal URL declared in the Play Console
            # Data safety form. A declared URL that redirects is not a page
            # that answers, and this site has nothing invested in clean URLs:
            # no page links to an extensionless path.
            if hosting.get("cleanUrls"):
                fail(rel, "cleanUrls is on, so Hosting 301s /profile.html to "
                          "/profile — but that exact URL is what the Play "
                          "Console Data safety form declares, and it has to "
                          "answer directly")
        if rel == ".firebaserc":
            if data.get("projects", {}).get("default") != "actordb-cf981":
                fail(rel, "default project is not actordb-cf981")


# Patterns for things that must never come back. This repository shipped a
# service account key and an OpenAI key in its history; the point of a guard
# is that the next one is caught before it is pushed rather than after.
SECRET_PATTERNS = [
    ("private key block", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
    ("GCP service account", re.compile(r'"type"\s*:\s*"service_account"')),
    ("Google API key", re.compile(r"AIza[0-9A-Za-z_\-]{35}")),
    ("OpenAI key", re.compile(r"sk-[A-Za-z0-9]{32,}")),
    ("GitHub token", re.compile(r"gh[pousr]_[A-Za-z0-9]{36,}")),
    ("AWS access key", re.compile(r"AKIA[0-9A-Z]{16}")),
    ("bearer-looking assignment",
     re.compile(r"""(?i)\b(api[_-]?key|secret|token|password)\b\s*[:=]\s*['"][A-Za-z0-9_\-]{16,}['"]""")),
]

SCAN_SUFFIXES = {
    ".html", ".css", ".js", ".json", ".txt", ".xml", ".md",
    ".yml", ".yaml", ".py", ".sh", ".toml", ".cfg", ".env",
}
SCAN_SKIP_DIRS = {".git", "node_modules"}


def check_no_secrets() -> None:
    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue
        if any(part in SCAN_SKIP_DIRS for part in path.parts):
            continue
        if path.suffix.lower() not in SCAN_SUFFIXES:
            continue
        if path.resolve() == Path(__file__).resolve():
            continue  # this file necessarily contains the patterns
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for label, pattern in SECRET_PATTERNS:
            if pattern.search(text):
                rel = path.relative_to(ROOT)
                fail(str(rel), f"looks like a committed secret ({label})")


# --------------------------------------------------------------------------

def main(argv: list[str] | None = None) -> int:
    global ROOT, PUBLIC
    args = list(argv if argv is not None else sys.argv[1:])
    if args:
        ROOT = Path(args[0]).resolve()
        PUBLIC = ROOT / "public"
    failures.clear()

    if not PUBLIC.is_dir():
        print(f"{PUBLIC} not found — run this from the repository root", file=sys.stderr)
        return 2

    pages = sorted(PUBLIC.glob("*.html"))
    if not pages:
        fail("public/", "no HTML pages found")

    docs: dict[str, Doc] = {}
    for page in pages:
        raw = page.read_text(encoding="utf-8")
        doc = parse(page)
        name = page.name
        docs[name] = doc
        check_structure(name, doc)
        check_headings(name, doc)
        check_images(name, doc)
        check_no_javascript(name, doc)
        check_structured_data(name, doc)
        check_meta(name, doc)
        check_new_tab_links(name, doc)
        check_local_targets(name, doc)
        check_anchors(name, doc, raw)
        check_account_deletion(name, doc)

    check_discoverability(docs)
    check_sitemap()

    for sheet in sorted(PUBLIC.glob("*.css")):
        check_css(sheet)

    check_config()
    check_no_secrets()

    checked = ", ".join(p.name for p in pages)
    if failures:
        print(f"FAILED — {len(failures)} problem(s) in {checked}\n", file=sys.stderr)
        for problem in failures:
            print(f"  - {problem}", file=sys.stderr)
        return 1

    print(f"OK — {checked} pass structure, headings, alt text, metadata,")
    print("     zero-JavaScript, structured data, local targets, anchors,")
    print("     new-tab link safety, stylesheet integrity, hosting config,")
    print("     sitemap coverage, the account deletion contract")
    print("     and secret scanning.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
