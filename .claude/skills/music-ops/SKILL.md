---
name: music-ops
description: AI music-career command center -- evaluate gigs/labels/grants, generate EPKs, scan portals, track submissions
user_invocable: true
args: mode
argument-hint: "[auto-pipeline | scan | deep | epk | gig | compare | pitch | promo | djs | management | batch | tracker | pipeline | outreach | release | collab | offer | contract | rider | advance | interview-prep | patterns | followup]"
---

# music-ops -- Router

## Mode Routing

Determine the mode from `{{mode}}`:

| Input | Mode |
|-------|------|
| (empty / no args) | `discovery` -- Show command menu |
| Opportunity text or URL (no sub-command) | **`auto-pipeline`** |
| `gig` | `gig` |
| `compare` | `compare` |
| `outreach` | `outreach` |
| `deep` | `deep` |
| `epk` | `epk` |
| `release` | `release` |
| `collab` | `collab` |
| `offer` | `offer` |
| `contract` | `contract` |
| `rider` | `rider` |
| `advance` | `advance` |
| `interview-prep` | `interview-prep` |
| `tracker` | `tracker` |
| `pipeline` | `pipeline` |
| `pitch` | `pitch` |
| `promo` | `promo` |
| `djs` | `djs` |
| `djs {genre or track description}` | `djs` |
| `{bare genre/BPM/mood string}` (e.g. "afro house 120bpm") | `djs` |
| `management` | `management` |
| `management {framing or refinement}` | `management` |
| `scan` | `scan` |
| `batch` | `batch` |
| `patterns` | `patterns` |
| `followup` | `followup` |

**Auto-pipeline detection:** if `{{mode}}` is not a known sub-command AND contains opportunity text (keywords: "call for submissions", "lineup", "booking", "demo submission", "open call", "festival", "playlist", "A&R", "deadline", "residency", promoter/label name) OR is a URL to a festival / label / booking page -> execute `auto-pipeline`.

**DJ-query detection:** if `{{mode}}` is a bare genre / BPM / style / mood string (e.g. "afro house 120bpm", "organic house downtempo, sax lead", "jazz-electronic 95bpm") with no opportunity keywords -> execute `djs`.

Otherwise show discovery.

---

## Discovery Mode (no arguments)

Show this menu:

```
music-ops -- Music Career Command Center

Available commands:
  /music-ops {URL or text} → AUTO-PIPELINE: evaluate + EPK + pitch + tracker
  /music-ops pipeline      → Process pending URLs from inbox (data/pipeline.md)
  /music-ops gig           → Evaluate a single opportunity (A-F)
  /music-ops compare       → Rank multiple opportunities side-by-side
  /music-ops outreach      → Find A&R / promoter / booker contacts + draft message
  /music-ops deep          → Deep research on a label / festival / promoter / outlet
  /music-ops epk           → Generate one-sheet EPK tailored to the target
  /music-ops release       → Evaluate a release strategy (single / EP / LP / remix)
  /music-ops collab        → Evaluate a collab or remix idea
  /music-ops offer         → Answer an offer: counter, accept or decline (drafts only)
  /music-ops contract      → Plain-English read of a contract (not legal advice)
  /music-ops rider         → Technical and hospitality rider
  /music-ops advance       → Booked to paid: confirm, travel, invoice, chase
  /music-ops interview-prep → Prep for a press, podcast or A&R call
  /music-ops tracker       → Submission status overview
  /music-ops pitch         → Draft a pitch (label / promoter / press / playlist / sync)
  /music-ops promo         → Launch a promo campaign — blogs / playlists / radio / YT (plays + views)
  /music-ops djs {genre}   → Reachable DJs / curators / hosts with IG handles + DM drafts
  /music-ops management    → Find managers / agencies + drafts (cached in data/managers.yml)
  /music-ops scan          → Scan portals and discover new opportunities
  /music-ops batch         → Batch evaluation with parallel workers
  /music-ops patterns      → Analyse rejection / silence patterns
  /music-ops followup      → Follow-up cadence: flag overdue, draft follow-ups

Inbox: add URLs to data/pipeline.md → /music-ops pipeline
First time? Run: node setup.mjs   (or: node setup.mjs --example to try a fictional artist)
```

---

## Context Loading by Mode

After determining the mode, load these files before executing:

### Modes that require `_shared.md` + their mode file:
Read `modes/_shared.md` + `modes/_profile.md` + `modes/{mode}.md`

Applies to: `auto-pipeline`, `gig`, `compare`, `epk`, `outreach`, `pitch`, `promo`, `djs`, `management`, `pipeline`, `scan`, `batch`, `offer`, `contract`, `advance`.

### Standalone modes (only their mode file + `_profile.md`):
Read `modes/_profile.md` + `modes/{mode}.md`

Applies to: `deep`, `release`, `collab`, `tracker`, `patterns`, `followup`, `rider`, `interview-prep`.

---

## Identity Files (ALWAYS read for evaluations)

- `epk.md` -- master artist bio / EPK in markdown
- `article-digest.md` -- compact proof points (plays, press, standout shows) -- optional
- `config/profile.yml` -- canonical identity (name, aliases, links, fee targets, visa status)
- `modes/_profile.md` -- user archetypes, narrative, pitch scripts, location policy
