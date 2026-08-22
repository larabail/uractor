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

```bash
firebase deploy --only hosting
```

Deploys are manual and go to the default Hosting site of `actordb-cf981`,
which `uractor.com` points at.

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
