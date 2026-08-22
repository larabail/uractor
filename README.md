# uractor.com

The marketing site for [UrActor](https://github.com/larabail/UrActorAPP) — a
single static page that says what the app is and points at the two places you
might actually want to go: the downloads and the API.

It is deliberately small. No build step, no framework, no JavaScript. Three
files and a folder of images.

## What is here

```
public/
  index.html      the page
  404.html        not-found page, same styling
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

The palette here is taken from `api.uractor.com` — black, `#C69749` gold — so
the three read as one family.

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
UrActor. Both must stay credited in the footer.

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
