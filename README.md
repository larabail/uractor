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
Flutter client. That is all gone from the working tree, but it is still in the
history, including two very large JSON dumps (~160 MB) and, more importantly, a
Firebase **service account key** that was committed in plaintext as
`privateKey.json`.

Deleting a file does not revoke a credential. That key must be rotated in the
Google Cloud console for `actordb-cf981` if it has not been already.
