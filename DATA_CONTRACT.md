# Data Contract -- music-ops

Two layers. Do not mix them.

## User Layer (your data, NEVER auto-updated)

| File | Purpose |
|------|---------|
| `epk.md` | Master EPK / bio |
| `article-digest.md` | Proof points -- plays, press, shows |
| `config/profile.yml` | Canonical identity, fee targets, visa rules |
| `modes/_profile.md` | Archetypes, narrative, pitch scripts, territory policy |
| `portals.yml` | Festival / label / grant scanner config |
| `data/submissions.md` | Tracker |
| `data/pipeline.md` | Inbox |
| `data/scan-history.tsv` | Scanner dedup state |
| `reports/` | Evaluation reports |
| `output/` | Generated EPK PDFs + pitch drafts |
| `press-kit/` | Story bank + outlet intel |

## System Layer (auto-updatable, DO NOT put user data here)

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Agent instructions |
| `AGENTS.md` | Other-agent instructions |
| `modes/_shared.md` | Archetypes, scoring, territory rules |
| `modes/{mode}.md` | All mode files except `_profile.md` |
| `templates/` | EPK HTML template, portals example, canonical statuses |
| `batch/` | Batch runner + worker prompt |
| `*.mjs` | All scripts |
| `.claude/skills/music-ops/SKILL.md` | Router |
| `package.json`, `VERSION`, `LICENSE` | Repo metadata |

## Rule

If the artist asks to customize anything, write to the User Layer. If a change would normally go in the System Layer but the artist wants it personalised, instead add the personalisation to `_profile.md` or `profile.yml` and leave the system layer untouched.
