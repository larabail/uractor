# Security

## Reporting a vulnerability

Report privately. Do not open a public issue.

Use [private vulnerability reporting][advisories] on this repository, which goes
to the maintainer and stays private until a fix ships.

[advisories]: https://github.com/larabail/uractor/security/advisories/new

Please include what you can: what an attacker gains, the steps to reproduce it,
and the affected commit. A report that shows the impact is far more useful than
one that only names a weakness.

Expect an acknowledgement within a week. You will be told when a fix lands, and
credited if you would like to be.

## Scope

This repository holds a static marketing site and the configuration that
deploys it. In scope:

- `public/` — the served markup, stylesheet and images
- `firebase.json` — hosting rules, headers and cache policy
- `.github/workflows/` — anything that could be made to deploy the wrong thing,
  or leak the deploy credential
- `tool/check_site.py` — a way to make the gate pass while the site is broken

The site has **no backend, no forms, no cookies, no analytics and no
JavaScript**, so the usual web application classes do not apply here. The
interesting attack surface is the deploy path, not the page.

Reports about the UrActor app itself belong in
[larabail/UrActorAPP](https://github.com/larabail/UrActorAPP/security/advisories/new).

Out of scope: findings against Firebase Hosting, TMDB or OMDb themselves;
missing headers that have no exploitable consequence on a static page with no
script; and scanner output with no demonstrated impact.

## What is not a vulnerability

**The absence of a Content-Security-Policy.** Worth adding, and welcome as a
pull request, but a page that executes no script and embeds no third-party
frame has nothing for a CSP to prevent.

**Firebase Web API keys.** If one appears in a UrActor property, it identifies
the project rather than granting access to it. Access is decided by the
Firestore rules in the app repository.

## History

This repository was private until 2026 and existed for two years before that as
a Firebase web application, which is what `uractor.com` served until this
rewrite. Credentials were committed to it during that period.

Its history was rewritten before the repository was made public. The commits
that carried those values no longer contain them, and each credential has been
rotated or retired at its source, so nothing reachable here is live. Reporting
one back is not necessary.

If you find one that was **missed**, that is very much worth a report — send it
privately using the link above rather than opening an issue.

The pull request gate now scans every commit for credential-shaped strings, so
the next one is caught before it lands rather than years afterwards. See
`tool/check_site.py`.
