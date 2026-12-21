# Architecture

Claude Code is the engine. Markdown files are the instructions and the data. Small Node scripts do the maths so Claude never has to.

```
config/profile.yml      who you are: fees, live format, passport and visa regions
modes/_profile.md       your taste: target labels, voice, negotiation lines
epk.md                  your master bio and credits
article-digest.md       proof points (streams, plays, press), quoted exactly
portals.yml             where the scanner looks

modes/_shared.md        system: archetypes, scoring, tracker contract, guardrails
modes/*.md              one file per command (gig, pitch, epk, offer, ...)
.claude/skills/music-ops/SKILL.md   routes /music-ops <word> to a mode

data/submissions.md     the tracker        data/follow-ups.md   nudges sent
reports/                one evaluation per opportunity
output/                 PDFs and pitch drafts
```

## Layers

User layer (yours, never committed, never updated): the profile, EPK, digest, portals, `data/`, `reports/`, `output/`, `press-kit/`.
System layer (safe to update): modes, scripts, `lib/`, templates, `batch/`, `tests/`. Full list in [DATA_CONTRACT.md](../DATA_CONTRACT.md).

Rule: a mode never contains one artist's facts. It reads the profile.

## Flow

1. Input: a URL, pasted text, or an inbox line in `data/pipeline.md`.
2. Evaluate: archetype, then blocks A-G in `modes/gig.md`. Score formula: `0.25A + 0.25B + 0.30C + 0.20D + E`, clamped 1.0-5.0.
3. Log: write a row file to `batch/tracker-additions/`, run `node merge-tracker.mjs`. Nothing else edits the tracker.
4. Draft: pitch, EPK, rider. You read and send.
5. Follow up: `node followup-cadence.mjs` says who is due.

## Shared code

`lib/tracker.mjs` holds the table parser, status and archetype vocab and safe writes. Every tracker script uses it, so there is one definition of a row.

## Batch

`batch/batch-runner.sh` starts one headless `claude -p` worker per opportunity, limited to Read, WebFetch and WebSearch. Workers print one tab-separated line; the runner turns it into a tracker addition and runs merge and verify. State is in `batch/batch-state.tsv`, so a stopped run resumes.
