<!--
Title this pull request like a commit: kind(scope): imperative summary
e.g. feat(hero): let the chapter rail survive below 1180px
-->

## What this changes

<!-- What was wrong or missing before, and what this does about it. -->

## Why this way

<!--
The reasoning, and what you rejected. If you weighed two approaches, say which
and why the other lost. If you deliberately left something undone, say so here
rather than leaving it to be discovered.
-->

## How it was checked

<!--
`python3 tool/check_site.py` is the floor, not the ceiling. Say what you looked
at by hand that a checker cannot: how it reflows on a phone, whether the tab
order still makes sense, how it reads with the stylesheet disabled.
-->

## Checklist

- [ ] Branched off `master`; no commits made directly on `master`
- [ ] `python3 tool/check_site.py` passes
- [ ] `python3 tool/test_check_site.py` passes, and any new rule in the gate
      has a case proving it fails when it should
- [ ] The page still ships **no executable JavaScript**
- [ ] Headings still run `h1 → h2 → h3` with nothing skipped, and every image
      has meaningful `alt`
- [ ] Any new colour was checked for contrast — AA for text, 3:1 for the edge
      of anything interactive. See the token table in the README
- [ ] `prefers-reduced-motion` is honoured by anything that moves
- [ ] README.md was updated for any change to setup, commands, CI, deploy or
      the design's rules
- [ ] No credential of any kind is in the diff
- [ ] No commit carries a `Co-authored-by` trailer
