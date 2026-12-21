# Contributing to music-ops

Thanks for helping. music-ops is built with Claude Code, and you can use it to work on itself.

## Before you send a pull request

Open an issue first for anything bigger than a bug fix, and wait for a yes. That saves you building something we cannot take.

A good pull request fixes a listed bug or adds something we agreed on, says what changed and why, and keeps the project simple.

## Quick start

1. Open an issue.
2. Fork the repo and make a branch.
3. Make the change.
4. Run the checks (below).
5. Open a pull request that links the issue.

## What to contribute

Good first contributions:
- Festivals, labels, grants and sync libraries for `templates/portals.example.yml` (public pages only)
- Better wording in modes, from how artists really work
- Fictional example artists in `examples/` for other genres and passports
- Docs fixes

Bigger ones:
- Scoring changes in `modes/_shared.md`
- New modes in `modes/`
- Script improvements (`*.mjs`)

## Rules

- Scripts handle missing files without crashing, refuse arguments they do not know, and write files atomically.
- Never commit private data: your bio, profile, tracker, reports, contracts, fees. The `No private data in PRs` check blocks it. Use fictional data in `examples/`.
- Mode files never hardcode one artist's facts. They read `config/profile.yml` and `modes/_profile.md`.
- Numbers an artist quotes come from their own files, never from a mode.

## What we do not accept

- Scraping behind a login, getting around captchas or robots.txt, or anything else that breaks a platform's terms.
- Anything that sends a pitch, demo or application without the artist reading it first. music-ops drafts; the artist sends.
- Pay-to-play features (buying plays, followers or placement).
- New outside API dependencies without an issue first.
- Real personal data of any kind.

## Checks

```bash
npm install
npm test                      # unit tests
node setup.mjs --example      # try the fictional artist (use MUSIC_OPS_ROOT=/tmp/x to keep it out of your folder)
node doctor.mjs --check-data
node build-epk.mjs --example --html-only
```

A PDF test runs when `MUSIC_OPS_CHROME` points at a Chrome or Chromium binary.

## Syncing from career-ops

music-ops started from [career-ops](https://github.com/career-ops-hq/career-ops) (MIT). The two share no git history, so `git merge` and GitHub's Sync fork button do not work. We read upstream's releases and port what helps a musician. Do this every few months, or when `node update-system.mjs check --upstream` says there is a newer release.

1. **Add the remote once** (named `upstream`, fetch only):
   ```bash
   git remote add upstream https://github.com/career-ops-hq/career-ops.git   # or: git remote set-url upstream ...
   git remote set-url --push upstream DISABLED
   ```
2. **Check for news:** `node update-system.mjs check --upstream`. It compares the release in `.upstream.json` with upstream's latest tag.
3. **Fetch and read:**
   ```bash
   git fetch upstream --no-tags
   git worktree add ../career-ops-upstream upstream/main
   ```
   Read upstream's `CHANGELOG.md` from the version in `.upstream.json` up. Compare any file with `diff -u ../career-ops-upstream/<file> <file>`.
4. **Sort every change** into take, skip or adapt using the table in [docs/UPSTREAM.md](docs/UPSTREAM.md).
5. **Apply on a branch** named `sync/career-ops-X.Y.Z`: one area per commit, so each one reads and reverts on its own.
6. **Run the checks** above. A script you took must pass `npm test` and a run on the example artist.
7. **Record it:** update `basedOn` and `reviewedThrough` in `.upstream.json`, and add a dated entry to the sync log in `docs/UPSTREAM.md`.
8. **Open a pull request** with a plain-language list of what was taken, skipped and adapted.
9. Clean up: `git worktree remove ../career-ops-upstream`.

Keep upstream's copyright line in `LICENSE`. We never push to upstream.
