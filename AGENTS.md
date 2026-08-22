# Working in this repository

This repo is the source of [uractor.com](https://uractor.com) — two static
pages, no build step, no framework, no JavaScript. `README.md` covers what it
is and how it works; this file covers how work gets done.

## The rules

### Never commit to `master`

`master` is what is deployed: every merge publishes to Firebase Hosting. All
work happens on a branch and lands through a pull request, which needs the
owner's approval.

Branch names are `kind/short-description`, matching the commit convention
below — `feat/chapter-rail`, `fix/mobile-nav`, `ci/preview-channel`,
`docs/contributing`.

### Never add a `Co-authored-by` trailer

Commits must not carry `Co-authored-by:` lines, and in particular must not
attribute anything to Copilot. If your tooling adds one by default, strip it
before committing. This applies to squash-merge commit bodies too.

### The site ships no JavaScript

This is the rule the whole design rests on, and it is enforced rather than
merely intended — `tool/check_site.py` fails the build on any executable
`<script>`. A `application/ld+json` block is fine; it runs nothing.

If something seems to need script, it almost certainly does not. The scroll
progress indicator is a CSS scroll-driven animation. Say so in the pull request
if you genuinely cannot avoid it, because it changes what this repository is.

### The document comes first, the concept second

The film-print styling is painted on top of a plain, correct HTML document.
Semantic landmarks, headings in order, real `<a href>`, meaningful `alt`. Turn
the stylesheet off and the page should still read as a sensible document. Any
change that inverts that ordering — markup shaped to serve an effect — is the
thing to push back on.

### Changes come with checks

```bash
python3 tool/check_site.py        # must pass
python3 tool/test_check_site.py   # must pass
```

Both use only the standard library, so there is nothing to install. If you add
a rule to the gate, add a case to the tests that proves it fails when it
should — a checker that only ever passes is indistinguishable from no checker.

### Colour is checked, not chosen by eye

The README carries a table of every token with its contrast ratio. Text clears
AA; anything that forms the edge of an interactive control clears 3:1, which is
what `--edge` exists for. `--faint` is below that on purpose and must never
border a link or button.

### A link that opens a tab has to say so

`downloads.uractor.com` and `developer.uractor.com` open in a new tab. Any link
that does needs `rel="noopener"` and a visually hidden `(opens in a new tab)`,
and the gate rejects it otherwise. Link humans at `developer.uractor.com`, not
`api.uractor.com` — the latter is now the JSON endpoint and serves no pages.

### Keep `README.md` current

It is the first map for anyone arriving. If a change alters the design's rules,
the commands, CI, or the deploy, update the README in the same pull request.

## Commit convention

Conventional Commits, with a body that explains the reasoning.

```
kind(scope): imperative summary in lower case

Why this change was needed, and what was wrong before.

What the change does about it, and any consequence a reader would not guess.
Note anything deliberately left undone.
```

Kinds in use: `feat`, `fix`, `refactor`, `docs`, `ci`, `chore`. The scope is the
area touched — `hero`, `credits`, `ci`, `l10n` — and is optional when a change
is genuinely repo-wide.

The summary stays under about 72 characters, is imperative ("add", not "added"),
and has no trailing full stop.

The body is the part that matters. Explain the problem before the solution. A
diff shows what changed; only the message can say why, and why the alternatives
were worse.

Do not describe the change as a list of edited files. Do not write "as
requested". Do not mention the agent, the model, or the conversation.

## Pull requests

The title becomes the squash-merge subject, so it has to stand on its own in
`git log`. Same shape as a commit summary. Never `Update index.html`, `changes`
or `WIP`.

Fill in the template. The checklist is not decoration.

## Deploying

Merging to `master` deploys. There is nothing to run by hand.

The one thing worth knowing: `firebase.json` names no Hosting `site`, so it
targets the Firebase project's **default** site, which is what `uractor.com`
resolves to. Two other repositories deploy into the same project, to
`uractor-downloads` and `uractordeveloper`. That relationship is implicit, which
is why the deploy ends by fetching the live page and asserting this revision's
markup came back. Do not remove that step.

## Things that will waste your time

- **Never write the skip-ci marker literally in a commit message**, not even in
  the body while explaining it. GitHub scans the whole message, so a commit that
  merely mentions it runs no workflows at all, and the pull request then sits
  with no checks and nothing to say why.
- **Do not rename `public/profile.html`, and do not turn `cleanUrls` back on.**
  The name reads like a leftover, but it is the URL declared in the Play
  Console Data safety form, and an Android release was rejected when it
  returned 404. `cleanUrls` 301s every `.html` URL to its extensionless form,
  which leaves that declared URL redirecting rather than answering. Neither
  breaks the build on its own — both block the next release. The form has to
  move first.
- The `UrActor` wordmark in the masthead is a single flex item on purpose. Split
  `Ur` and `Actor` into two children and the container's `gap` opens a space in
  the middle of the name.
- The images in `public/assets/` are generated from the app's iOS icon. Do not
  reintroduce the old horizontal wordmark or the black round badge; both predate
  the current icon. The README has the regeneration command.
- External links are deliberately not checked by CI, because
  `downloads.uractor.com` is not deployed yet and every build would fail for a
  reason no pull request introduced.
