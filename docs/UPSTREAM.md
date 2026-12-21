# Staying in step with career-ops

Music-Ops started from [career-ops](https://github.com/career-ops-hq/career-ops) (MIT) in April 2026, at v1.4.0. It is now its own project. We read upstream's releases now and then and port what helps a musician. `.upstream.json` records the last version reviewed. `node update-system.mjs check --upstream` says if there is something newer.

How to do a sync: [CONTRIBUTING.md, "Syncing from career-ops"](../CONTRIBUTING.md).

## Rules

| Take | Skip | Adapt |
|------|------|-------|
| Bug and safety fixes in shared scripts (scan, tracker tools, doctor, PDF). CI, release and security automation. Docs structure. | The job-board registry and map, interview, salary and application-form features, translated READMEs, web UI and plugins, other-model runners. | Anything that touches the tracker, statuses, scoring, templates or portals: rewrite it for the music schema. |

Always kept: every music mode and file (gig, label, grant, DJs, management, EPK, promo, duo and visa logic).

## Sync log

### 2026-12-21: career-ops v2.0.0 (upstream commit `d022e6f`, release commit `540be9d`)

The repo had no shared history with upstream, so nothing was merged. Files were compared by hand.

**Found:** our tracker scripts still worked on the old job file (`applications.md`, job statuses) while every mode wrote the music tracker (`data/submissions.md`). They did not work together. Fixed as part of this sync.

**Taken (ported):**
- Safe file handling: atomic writes with a backup, refusing symlinks, CRLF kept, unknown flags refused.
- Scanner: obey robots.txt, public pages only, size cap, de-duplicate by URL, no bot-check evasion.
- `doctor` checks (Node version, missing packages by name, optional Chrome, YAML validity).
- PDF: flag checks, render timeout, atomic write, local fonts, own-Chrome override.
- CI: test workflow (Linux and macOS, Node 20 and 22), a guard that blocks personal files in pull requests, pinned action versions.
- release-please for versioned releases, Dependabot and Renovate cleanup.
- Updater (`update-system.mjs`), rebuilt to fast-forward only.
- SECURITY, SUPPORT, GOVERNANCE, code of conduct and PR and issue templates, now pointing at this repo.

**Adapted:** tracker scripts (merge, dedup, normalize, verify, follow-up, patterns) rewritten on one shared parser for the music columns; scanner and portals template; EPK build (new `build-epk.mjs`); the first-run setup and the profile and portals templates.

**Skipped:** the Go dashboard (not in this repo), job-board registry and map, interview, salary and application features, translated READMEs, plugins and web UI, upstream's seven-thousand-line scanner, OpenRouter and Gemini runners.

**Added here, not from upstream:** modes `offer`, `contract`, `rider`, `advance`; an example artist folder (`examples/zayan-khan/`, public details, sample tracker rows); profile-driven duo and visa rules; the dated release plan.

## Detach plan (written, not done)

Today this repo is still a GitHub fork of career-ops, so GitHub shows "forked from", lists it in that network and can offer PRs back to it. The plan is to detach it and keep career-ops as a plain remote. Nothing below has been run.

### What the owner does

1. Optional: merge the sync pull request first, so the detached repo starts from the new code.
2. Ask GitHub Support to detach the fork. Only Support can do this: https://support.github.com/contact (choose "Repository"). Suggested text:
   > Please detach `zayansalman/AI-Music-Artist-Outreach` from its fork network (parent `career-ops-hq/career-ops`). I want it as a standalone repository. I understand this cannot be undone. It currently has one fork; please tell me what happens to it.
3. Edit the repository description (it still says it is a fork of career-ops) and add topics, for example `music`, `claude-code`, `epk`, `independent-artist`.
4. Check it worked:
   ```bash
   gh repo view zayansalman/AI-Music-Artist-Outreach --json isFork,parent
   ```
   `isFork` should be `false`.

### Remote changes (after step 2, or any time)

The `upstream` remote still points at the old `santifer/career-ops` address. Point it at the current home and make it fetch-only:

```bash
git remote set-url upstream https://github.com/career-ops-hq/career-ops.git
git remote set-url --push upstream DISABLED
git fetch upstream --tags
```

### Good to know

- Tags `v1.x` came from career-ops and are ignored. Our releases are tagged `music-ops-vX.Y.Z`.
- After detaching, GitHub's "Sync fork" button disappears (it never worked here, there is no shared history). Syncing stays a manual port, as above.
- You can no longer open pull requests straight back to career-ops from this repo. To send a fix upstream, fork career-ops fresh.
- Keep upstream's copyright line in `LICENSE`; MIT requires it.
- Old links keep working: GitHub redirects renamed repositories.
- The one existing fork of this repo may stay attached to career-ops; ask Support when you write.
