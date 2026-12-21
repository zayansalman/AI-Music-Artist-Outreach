# Scripts

Run these instead of doing date or counting maths by hand. Every script refuses flags it does not know (exit 2), never follows symlinks when writing, and writes atomically with a `.bak` copy. All read `MUSIC_OPS_ROOT` if you keep your data outside the repo.

| Command | What it does |
|---------|--------------|
| `node setup.mjs [--example]` | First run: copies blank templates, or the example artist Zayan Khan. Never overwrites. |
| `node doctor.mjs [--check-data]` | Is Node, are packages, Chrome and your files in place. `--check-data` also runs the tracker check. |
| `node sync-check.mjs` | Is your profile and EPK consistent (missing fields, still the example name, stale digest). |
| `node merge-tracker.mjs [--dry-run] [--verify]` | The only way new rows enter `data/submissions.md`. Reads `batch/tracker-additions/*.tsv`. |
| `node verify-pipeline.mjs` | Tracker health: columns, statuses, archetypes, scores, report links, duplicates. |
| `node normalize-statuses.mjs [--dry-run]` | Maps status and archetype aliases to the canonical ones in `templates/states.yml`. |
| `node dedup-tracker.mjs [--dry-run]` | Merges duplicate rows for the same target. |
| `node followup-cadence.mjs [--summary] [--overdue-only] [--today=YYYY-MM-DD]` | Who is due a nudge, with per-archetype timing. |
| `node analyze-patterns.mjs [--summary] [--min-threshold=N]` | What replies and what goes quiet. Needs 5 sent rows by default. |
| `node scan.mjs [--dry-run] [--portal=...] [--category=...] [--territory=...] [--no-browser]` | Looks for open calls listed in `portals.yml`. Obeys robots.txt, public pages only. |
| `node build-epk.mjs [--example] [--for="Name"] [--bio=short\|long] [--html-only]` | One-page EPK (HTML and PDF) from your profile and `epk.md`. |
| `node generate-pdf.mjs in.html out.pdf [--format=a4\|letter]` | HTML to PDF. Set `MUSIC_OPS_CHROME` to use your own Chrome. |
| `node update-system.mjs check [--upstream]` | New Music-Ops release? `--upstream` also checks career-ops. |
| `node update-system.mjs apply` | Fast-forward only. Refuses if tracked files changed. |
| `npm test` | Test suite (the PDF test runs when `MUSIC_OPS_CHROME` is set). |

`npm run <name>` works for most of these (see `package.json`).

## Tracker files

- `data/submissions.md`: `| # | Logged | Archetype | Target | Territory | Score | Status | Sent | Report | Notes |`
- `data/follow-ups.md`: `| # | Row | Date | Target | Channel | Note |`
- `batch/tracker-additions/*.tsv`: `target, archetype, territory, score, status, report, notes` (tab separated)
- Statuses and archetypes: `templates/states.yml`

## Batch

`bash batch/batch-runner.sh --help`. Workers are read-only: they can read and browse, not write or send. See `batch/README.md`.
