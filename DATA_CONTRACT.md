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
| `data/follow-ups.md` | Nudges already sent |
| `data/djs.yml`, `data/managers.yml` | Outreach caches |
| `batch/batch-input.tsv`, `batch/tracker-additions/`, `batch/batch-state.tsv` | Batch work files |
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
| `templates/` | EPK HTML template, blank bio and proof-point templates, portals example, canonical statuses |
| `config/profile.example.yml`, `modes/_profile.template.md` | Blank templates `setup.mjs` copies from |
| `batch/` | Batch runner + worker prompt |
| `*.mjs`, `lib/`, `tests/` | All scripts and their tests |
| `examples/` | Example artist (Zayan Khan, public details only). Tracker rows are marked sample data |
| `.upstream.json`, `docs/UPSTREAM.md` | Record of what we follow from career-ops |
| `.claude/skills/music-ops/SKILL.md` | Router |
| `package.json`, `VERSION`, `LICENSE` | Repo metadata |

## Rule

If the artist asks to customize anything, write to the User Layer. If a change would normally go in the System Layer but the artist wants it personalised, instead add the personalisation to `_profile.md` or `profile.yml` and leave the system layer untouched.

## Known gap

`epk.md`, `article-digest.md` and `cv.md` at the repo root are currently tracked in git in the original repo. They are user-layer files and should be untracked (`git rm --cached`) and kept only on the artist's machine; `.github/workflows/no-user-data.yml` already blocks PRs that change them. Until then, treat them as the owner's files and never edit them in a system change.
