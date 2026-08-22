# uractor.com

The marketing site for [UrActor](https://github.com/larabail/UrActorAPP) — a
single static page that says what the app is and points at the two places you
might actually want to go: the downloads and the API.

It is deliberately small. No build step, no framework, no JavaScript. Three
files and a folder of images.

## The design — "The Reel"

The page presents itself as a film print you scrub through, because that is a
metaphor the subject matter actually earns: a thing that records what you watch
should not look like every other dark SaaS landing page.

| Device | What it is |
| --- | --- |
| Sprocket holes down both margins | A repeating gradient on `.reel::before/::after`. No markup. |
| Chapter rail with timecodes | A real `<nav>` of in-page anchors, fixed to the left above 1180px |
| The gold scrubber | `animation-timeline: scroll()` — CSS scroll-driven, **no JavaScript** |
| Academy leader | A conic-gradient countdown ring masked around the app icon |
| Slate line | `Reel 01 · Format Diary · Sound Optional · Cert Free` |
| Features | A numbered shot list, not a grid of cards |
| Footer | End credits — a `<dl>` of role/name pairs, closing on **Fin** |

### The rule underneath it

Borrowed from [LaraOS](https://github.com/larabail/laraos): **the plain
accessible document is built first, and the concept is painted on top.** The
metaphor is decoration over markup that reads correctly with CSS disabled.

- **Zero JavaScript.** Not "a small amount" — none. The only `<script>` on the
  page is `application/ld+json` metadata, which executes nothing.
- One semantic document: `header`, `nav`, `main`, `section`, `h1 → h2 → h3` in
  order, real `<a href>` everywhere.
- Skip link, visible `:focus-visible`, and `prefers-reduced-motion` honoured.
- `SoftwareApplication` JSON-LD for search results.

### Colour and contrast

Palette descends from `api.uractor.com` so the three UrActor sites read as one
family. Every text colour clears WCAG AA against `--black`:

| Token | Ratio | Used for |
| --- | --- | --- |
| `--bone` `#F2EFE6` | 17.3 | body and headings |
| `--prose` `#CFCAC0` | 12.2 | chapter prose |
| `--gold` `#E4B462` | 10.4 | accents, timecodes, primary button |
| `--prose-2` `#B6B1A8` | 9.3 | secondary prose |
| `--dim` `#8C8880` | 5.6 | rail labels, metadata |
| `--edge` `#5C5E62` | 3.1 | **borders of interactive things** (1.4.11) |
| `--faint` `#2E3033` | 1.8 | decorative rules only — never a control edge |

`--faint` is deliberately below the threshold and must never be used on the
border of a button or link, since non-text contrast applies to those. That is
what `--edge` exists for.

## What is here

```
public/
  index.html      the page
  404.html        "reel missing", same styling
  styles.css      all of the styling
  robots.txt
  sitemap.xml
  assets/         the app mark at web sizes
tool/
  check_site.py       the pull request gate
  test_check_site.py  proves the gate fails when it should
.github/
  workflows/      checks.yml, pr.yml, deploy.yml
  CODEOWNERS      every path is owned by @larabail
  dependabot.yml  keeps the pinned actions current
  pull_request_template.md
AGENTS.md         the working agreement
LICENSE           source-available, not open source
SECURITY.md       how to report, and what the history contained
firebase.json     hosting config
.firebaserc       Firebase project (actordb-cf981)
```

## The other UrActor sites

| Site | What it is | Where it comes from |
| --- | --- | --- |
| `uractor.com` | This page | This repo |
| `downloads.uractor.com` | App releases for every platform | The [app repo's](https://github.com/larabail/UrActorAPP) release workflow |
| `api.uractor.com` | Academy Award API and key management | `larabail/academy_awards_api` |

## Branding

The mark in `public/assets/` is the current app icon: a film strip around a
gradient star. It is copied from the app repo, at
`ios/Runner/Assets.xcassets/AppIcon.appiconset/1024.png`, which is the same
image Android uses as `@mipmap/round_logo`.

If the app icon changes, regenerate the three sizes from that source:

```bash
SRC=../UrActorAPP/ios/Runner/Assets.xcassets/AppIcon.appiconset/1024.png
for size in 512 192; do cp "$SRC" public/assets/mark-$size.png && sips -Z $size public/assets/mark-$size.png; done
cp "$SRC" public/assets/favicon-32.png && sips -Z 32 public/assets/favicon-32.png
```

Do not reintroduce the old horizontal `logo.png` wordmark or the black
`round_logo.png` badge. Both predate the current icon.

One trap worth knowing: the `UrActor` wordmark in the masthead is a single flex
item (`.mark .name`) on purpose. Split `Ur` and `Actor` into two children and
the flex container's `gap` opens a space in the middle of the name.

## Continuous integration

Two workflows, sharing one reusable set of checks so that master runs exactly
what the pull request ran.

| Workflow | Trigger | Does |
| --- | --- | --- |
| `checks.yml` | called by the other two | Validates the site and runs the checker's own tests |
| `pr.yml` | every pull request | Checks, then publishes a 7-day Firebase **preview channel** and comments the URL |
| `deploy.yml` | push to `master`, or manual | Checks, deploys to **live**, then smoke-tests `uractor.com` |

The preview URL is posted to the pull request as a comment, which the deploy
action does itself given `repoToken` and `pull-requests: write`. It updates one
comment rather than adding another on each push. The same URL is written to the
run summary, so a preview is never stranded if that comment fails — a narrowed
token, or a pull request from a fork.

### What "it builds" means here

There is no build step, so that question has no answer. What can still go
wrong is a page that deploys perfectly and is broken anyway, so
`tool/check_site.py` asserts the things that would otherwise reach the
domain unnoticed:

- markup is balanced, `<html lang>` is set, there is exactly one `<h1>` and no
  heading level is skipped
- every `<img>` has `alt`
- **no executable `<script>`** — the zero-JavaScript rule, enforced rather than
  merely intended. `application/ld+json` is allowed because it runs nothing
- the JSON-LD parses and is still a `SoftwareApplication`
- required metadata is present, the canonical URL is right, and the 404 is
  `noindex`
- every root-relative `href`/`src`, and the absolute `og:image`, resolves to a
  real file in `public/`
- every in-page `#anchor` has a matching `id`
- the stylesheet's braces balance and every `var(--token)` is defined
- `firebase.json` still points at `public/` and `.firebaserc` at `actordb-cf981`
- **nothing that looks like a credential** has been committed — private key
  blocks, service account JSON, `AIza…`, `sk-…`, `ghp_…`, `AKIA…`

It depends on nothing outside the Python standard library. There is no
install step to fail, no lockfile to drift, and no dependency that can
quietly change what a green build means.

`tool/test_check_site.py` breaks the site nineteen different ways and asserts
each one is caught, because a gate that only ever passes is indistinguishable
from no gate. Run both locally:

```bash
python3 tool/check_site.py
python3 tool/test_check_site.py
```

### Deliberately not checked

**External links.** `downloads.uractor.com` is not deployed yet, so an
external link check would fail every build for a reason no pull request
introduced. The internal ones are checked strictly; the external ones are
three URLs a human can spot.

### The secret CI needs

Both workflows read `FIREBASE_SERVICE_ACCOUNT` — the JSON key of a service
account on `actordb-cf981` holding the **Firebase Hosting Admin** role.

`larabail/UrActorAPP` already uses a secret of the same name, but secrets do
not cross repositories, so this one needs its own copy under
**Settings → Secrets and variables → Actions**.

The two workflows treat a missing secret differently, on purpose. The pull
request preview prints a notice and carries on, because nothing was being
published and a fork's pull request legitimately cannot read secrets. The
deploy fails loudly, because a silent skip would report a commit green while
the domain kept serving the previous revision.

If you would rather not keep a downloadable key at all — reasonable, given
what this repository's history contained — the alternative is Workload
Identity Federation with `google-github-actions/auth`, which issues a
short-lived token per run and needs no stored secret. It costs a one-time
setup in Google Cloud.

### Which Hosting site this deploys to

One Firebase project serves all three sites:

| Site | Domain | Deployed from |
| --- | --- | --- |
| default | `uractor.com` | this repo |
| `uractor-downloads` | `downloads.uractor.com` | `larabail/UrActorAPP` |
| `uractordeveloper` | `api.uractor.com` | `larabail/academy_awards_api` |

`firebase.json` here names no `site`, so it targets the project's default —
which is the one `uractor.com` resolves to. That relationship is implicit,
which is exactly why `deploy.yml` ends by fetching `https://uractor.com/` and
asserting this revision's markup came back. Without it, repointing the default
site would leave deploys passing while the domain served something else.

## Previewing

Anything that serves a directory will do, since there is nothing to compile:

```bash
cd public && python3 -m http.server 8000
```

Or with the Firebase emulator, which also exercises `firebase.json`:

```bash
firebase emulators:start --only hosting
```

## Deploying

Merging to `master` deploys. To publish the current `master` by hand — after
fixing something outside the repo, say — run the **Deploy** workflow from the
Actions tab.

The manual escape hatch, if CI is unavailable:

```bash
firebase deploy --only hosting
```

## Contributing

`master` is deployed on every merge, so nothing lands on it directly. Branch,
open a pull request, and fill in the template. The working agreement —
branch naming, commit convention, the rules the design depends on — is in
[AGENTS.md](AGENTS.md).

Every pull request needs the owner's approval and a green gate before it can
merge.

## Licence

Source-available, **not open source**. See [LICENSE](LICENSE).

The source is published so it can be read, audited and learned from. Reading,
quoting with attribution, and running it locally to evaluate or to prepare a
contribution are all fine. Hosting it, republishing it, or reusing its design
or code elsewhere needs written permission first.

The UrActor name and the app icon in `public/assets/` are branding, not sample
assets, and are excluded from all of the above.

## Security

Report privately through [security advisories][advisories] rather than opening
an issue. See [SECURITY.md](SECURITY.md), which also records what this
repository's history contained before it was rewritten and made public.

[advisories]: https://github.com/larabail/uractor/security/advisories/new

## Attribution

Film and television metadata comes from [TMDB](https://www.themoviedb.org/),
and IMDb ratings from [OMDb](https://www.omdbapi.com/). Neither endorses
UrActor. Both must stay credited in the end credits.

## A note on this repo's history

Until this rewrite, the repo held an old Firebase web app — the ancestor of the
Flutter client. It is gone from the working tree, and the history has been
rewritten to purge what should never have been in it:

| Removed from every commit | Was in |
| --- | --- |
| Firebase service account key and private key | `privateKey.json` |
| OpenAI API key | `index.html` |
| TMDB API keys (two) | 40+ HTML and JS files |
| Firebase Web API key | 41 files |
| ~230 MB of scraped JSON dumps and oversized images | `movies.json`, `movie_ids_*.json`, `src/*.png` |

The credential literals were replaced with `***REMOVED***` rather than dropping
the files, so the old pages still read as they did. `privateKey.json` was
deleted outright, being nothing but a credential. Every blob over 5 MB was
stripped, which took the repository from 118 MB to 54 MB.

**Rewriting history does not revoke anything.** The old objects existed on
GitHub, in clones, and in any CI cache that ever fetched them. Every key listed
above must be rotated at its source — Google Cloud for the service account and
the Firebase Web key, the OpenAI dashboard, and TMDB — and some of them almost
certainly still work.

This is also why the working tree carries no keys at all now: the page is
static and talks to nothing.
