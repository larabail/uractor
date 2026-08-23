# uractor.com

The site for [UrActor](https://github.com/larabail/UrActorAPP) — a landing page
that says what the app is and points at the two places you might actually want
to go, an account and data page that says how to delete your account and
everything in it, and the privacy policy.

It is deliberately small. No build step, no framework, no JavaScript. Five
files and a folder of images.

## The design — "The Reel"

The site presents itself as a film print you scrub through, because that is a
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

Every page is built from the same furniture. `profile.html` is the plainest of
them — a numbered procedure where the landing page has a shot list — and adds
only what prose with real lists and a readable email address needed.
`privacy.html` is the longest, and reuses that same furniture rather than
inventing a document style: chapters for the sections, a shot list for what is
collected, and the bordered `.wire` list for naming each third party against
what it receives.

### The rule underneath it

Borrowed from [LaraOS](https://github.com/larabail/laraos): **the plain
accessible document is built first, and the concept is painted on top.** The
metaphor is decoration over markup that reads correctly with CSS disabled.

- **Zero JavaScript.** Not "a small amount" — none. The only `<script>` on any
  page is `application/ld+json` metadata, which executes nothing.
- One semantic document per page: `header`, `nav`, `main`, `section`,
  `h1 → h2 → h3` in order, real `<a href>` everywhere.
- Skip link, visible `:focus-visible`, and `prefers-reduced-motion` honoured.
- `SoftwareApplication` JSON-LD for search results.

### Colour and contrast

Palette descends from `developer.uractor.com` so the UrActor sites read as one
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

## The account and data page

`public/profile.html` explains how to delete a UrActor account and what goes
with it. It exists because Google Play requires a route to account deletion
that a reviewer can reach without installing anything, and it is graded on what
it says rather than merely on answering.

**Its filename is fixed by something outside this repository.** The Play
Console Data safety form declares `https://uractor.com/profile.html`, and an
Android release was rejected because that URL returned 404. Renaming the file
does not break this build — it breaks the store listing, and the declared URL
then has to be edited and re-reviewed. If the page ever moves, the form has to
move first.

So `check_site.py` asserts the parts Play grades, because the failure mode is
invisible here and only surfaces weeks later as a blocked release:

- a `mailto:` route to deletion, for anyone who has uninstalled the app or lost
  the password that the in-app confirmation re-authenticates with
- the address in readable text as well as inside the `href`, so it can be
  copied by somebody with no mail client configured
- an unambiguous statement that deletion cannot be undone
- the page is not `noindex`, is listed in `sitemap.xml`, and is linked from the
  homepage's end credits
- **`cleanUrls` is off in `firebase.json`**

That last one is the least obvious and cost a preview deploy to find. Hosting
implements `cleanUrls` by 301-ing every `.html` URL to its extensionless form,
so with it on, `https://uractor.com/profile.html` answered `301 → /profile`.
The content was reachable and the declared URL still did not answer, which is
the same class of problem as the 404 that started this. `deploy.yml` now checks
the status code without following redirects.

### The pretty URLs, and why they are rewrites

`/privacy` and `/profile` both work, and neither is a redirect. They are
**rewrites**, which is the distinction the whole arrangement turns on:

| Approach | `/profile` | `/profile.html` | Declared URL survives |
| --- | --- | --- | --- |
| `redirects` | 200 | **301 → /profile** | ❌ |
| `cleanUrls: true` | 200 | **301 → /profile** | ❌ |
| `rewrites` | 200 | 200 | ✅ |

A rewrite serves the file at the pretty path with the URL unchanged, so both
spellings answer `200` and nothing points anywhere. A redirect on the `.html`
form is the same failure as the 404: reachable content, wrong declaration.

This was measured rather than assumed. Against the Hosting emulator, the
rewrite config answers `200` with `num_redirects=0` on all four URLs; a config
using `redirects` instead answers `301 Location: /privacy` on `/privacy.html`,
which is exactly the URL Play reads.

So `check_site.py` asserts the rewrites are present and point at the right
file, **and rejects any `redirects` entry touching either spelling** of either
page — the one mistake that looks like an improvement. `deploy.yml` fetches
both pretty URLs without `-L` and requires `200`.

If a page ever should move to its extensionless URL for real, the order is the
same as always: **the Console form moves first**, then the file.

What the page claims about the app comes from the app's own
`lib/popups/settings_pop_up.dart` and nowhere else. If that flow changes, this
page is wrong until it is changed here too.

## The privacy policy

`public/privacy.html` is the second page under a Play contract, and it broke
the same way: the Console's **privacy policy** field declares
`https://uractor.com/privacy.html`, that URL returned 404, and the listing was
rejected for not linking to a valid policy. As with `profile.html`, the
filename is fixed outside this repository — the form has to move before the
file can.

Answering is only half of it. Play grades the policy on whether it
comprehensively discloses what the app does with user data, so the content is
asserted too:

- every third party the app hands data to stays **named** — `Firebase`, `TMDB`,
  `OMDb` and `OpenAI`
- a `mailto:` route plus the address in readable text, since the policy
  promises access, correction and deletion on request
- a **last updated** date, because a policy that cannot be dated cannot be
  shown to have covered a given release
- a link onward to `/profile.html`, which is where deletion actually happens
- not `noindex`, listed in `sitemap.xml`, linked from the homepage

**The disclosure that is easiest to lose is the OpenAI one.** Generating
recommendations sends the titles of everything a user has marked as seen to
OpenAI — `lib/list_result.dart:485` posts them to `api.openai.com`, and the
production release workflow injects a real key, so the `_openAiApiKey.isEmpty`
early return above it does not fire in shipped builds. No account identifier
goes with them, but the watch history does. A later edit tightening the prose
could delete that paragraph without anything looking wrong, which is why
`check_site.py` fails the build if the page stops naming any of the four, and
why `deploy.yml` greps the live page for `OpenAI` rather than only checking its
status code.

Nothing here can see the app, so this cannot prove the list is *complete* — only
that a disclosure once written down does not vanish quietly. Adding an SDK to
the app still means editing this page by hand.

Two things this repository cannot fix, both noted here so they are not
rediscovered: the Play **Data safety form** has to declare the OpenAI transfer
as well, since a policy disclosing more than the form does is its own mismatch;
and Play requires a privacy policy link **inside the app**, which is an app-repo
change.

## What is here

```
public/
  index.html      the landing page
  profile.html    account and data — how to delete an account, and what goes
  privacy.html    the privacy policy — what is held, who sees it, where it goes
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
firebase.json     hosting config (cleanUrls off, pretty URLs by rewrite)
.firebaserc       Firebase project (actordb-cf981)
```

## The other UrActor sites

| Site | What it is | Where it comes from |
| --- | --- | --- |
| `uractor.com` | This site | This repo |
| `downloads.uractor.com` | App releases for every platform | The [app repo's](https://github.com/larabail/UrActorAPP) release workflow |
| `developer.uractor.com` | Academy Award API documentation and key management | `larabail/academy_awards_api` |
| `api.uractor.com` | The API endpoint itself — JSON only, no pages | `larabail/academy_awards_api` |

`api.uractor.com` used to serve the developer portal as well. It no longer
does: it answers with JSON and points at `developer.uractor.com`. Link humans
at the latter.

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
- the JSON-LD on every page parses, and the homepage's is still a
  `SoftwareApplication`
- required metadata is present on each page, each canonical URL points at the
  page carrying it, and the 404 is `noindex`. Both rules **default to the strict
  list**, so a page added later is guarded from the day it lands rather than
  silently unchecked
- every root-relative `href`/`src`, and every absolute `og:image`, resolves to a
  real file in `public/`
- every in-page `#anchor` has a matching `id`
- every page but the 404 is listed in `sitemap.xml`, and every `<loc>` there
  resolves to a real file
- **the account and data page still keeps its contract with Google Play** — the
  email route, the readable address, the statement that deletion is final, and
  a link to it from the homepage. See above
- **the privacy policy still names every third party it disclosed** — `Firebase`,
  `TMDB`, `OMDb` and `OpenAI` — and keeps its contact route, its date and its
  link to the deletion page. See above
- **both pages Play declares by URL still exist**, so removing one fails here
  and not in a store review
- **every `target="_blank"` carries `rel="noopener"` and announces itself** —
  see below
- the stylesheet's braces balance and every `var(--token)` is defined
- `firebase.json` still points at `public/`, still has `cleanUrls` off, still
  **rewrites** `/privacy` and `/profile` to their pages, and **redirects
  neither spelling** of either; `.firebaserc` still names `actordb-cf981`
- **nothing that looks like a credential** has been committed — private key
  blocks, service account JSON, `AIza…`, `sk-…`, `ghp_…`, `AKIA…`

It depends on nothing outside the Python standard library. There is no
install step to fail, no lockfile to drift, and no dependency that can
quietly change what a green build means.

`tool/test_check_site.py` breaks the site fifty-three different ways and
asserts each one is caught, because a gate that only ever passes is
indistinguishable from no gate. Two of those cases drop a bare, metadata-less
page into a copy of the tree — the only way to prove that the metadata and
canonical rules really do guard a page nobody has added yet. Run both locally:

```bash
python3 tool/check_site.py
python3 tool/test_check_site.py
```

### Links that open a new tab

The two destinations people leave for — `downloads.uractor.com` and
`developer.uractor.com` — open in a new tab, so the page they were reading
survives the trip. Every such link must carry both halves of the convention,
and `check_site.py` fails the build without them:

```html
<a href="https://downloads.uractor.com" target="_blank" rel="noopener">
  Download →<span class="vh"> (opens in a new tab)</span>
</a>
```

`rel="noopener"` is the security half: without it the opened page receives a
`window.opener` handle and can navigate this tab elsewhere. The `.vh` span is
the accessibility half — a tab appearing unannounced is disorienting for anyone
not watching the whole viewport, which is every screen reader user. `.vh` is
visually hidden and read aloud.

In-page anchors, the link back to `/` and the links to `/profile.html` and
`/privacy.html` stay in the same tab; nothing is being left behind. The
`mailto:` links on the account and data page and in the privacy policy hand off
to a mail client rather than opening a tab, so they take neither half of the
convention either.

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

One Firebase project serves them all:

| Site | Domain | Deployed from |
| --- | --- | --- |
| default | `uractor.com` | this repo |
| `uractor-downloads` | `downloads.uractor.com` | `larabail/UrActorAPP` |
| `uractordeveloper` | `developer.uractor.com`, and the `api.uractor.com` endpoint | `larabail/academy_awards_api` |

`firebase.json` here names no `site`, so it targets the project's default —
which is the one `uractor.com` resolves to. That relationship is implicit,
which is exactly why `deploy.yml` ends by fetching `https://uractor.com/` and
asserting this revision's markup came back. Without it, repointing the default
site would leave deploys passing while the domain served something else.

It fetches `https://uractor.com/profile.html` and
`https://uractor.com/privacy.html` in the same step, because those two URLs are
declared in the Play Console — one in the Data safety form, one in the privacy
policy field — and each returning 404 is what blocked a release in the first
place. A deploy that stopped serving either should fail here, not in a store
review weeks later. The privacy policy is checked for the word `OpenAI` as well
as for its status code, since a policy that answers 200 while no longer
disclosing a third party is wrong rather than merely missing.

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
an issue. See [SECURITY.md](SECURITY.md) for scope and what is in it.

[advisories]: https://github.com/larabail/uractor/security/advisories/new

## Attribution

Film and television metadata comes from [TMDB](https://www.themoviedb.org/),
and IMDb ratings from [OMDb](https://www.omdbapi.com/). Neither endorses
UrActor. Both must stay credited in the end credits.
