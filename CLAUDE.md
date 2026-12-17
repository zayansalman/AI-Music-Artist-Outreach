# Music-Ops -- AI Music Career Pipeline

## Origin

Music-Ops is a fork of [santifer/career-ops](https://github.com/santifer/career-ops) re-engineered for independent electronic music artists. Same architecture (Claude Code + modes + portal scanner + batch workers), different domain: **gigs, festivals, labels, sync, grants, press, playlists** instead of jobs.

Built for Zayan Khan ([zayankhanmusic.netlify.app](https://zayankhanmusic.netlify.app)) -- electronic producer/DJ based in Dhaka with 10+ years, 500K+ plays, UK background, targeting SE Asia (SL / TH / MY / SG), EU, NA (**full-cost-covered only** due to Bangladeshi passport + Dhaka base).

**It works out of the box, but is designed to be made yours.** Archetypes, opportunity types, scoring weights, pitch templates -- just ask Claude to change them. Edit `config/profile.yml` and `modes/_profile.md`; everything else is system layer.

## Data Contract (CRITICAL)

There are two layers. Read `DATA_CONTRACT.md` for the full list.

**User Layer (NEVER auto-updated, personalization goes HERE):**
- `epk.md`, `config/profile.yml`, `modes/_profile.md`, `article-digest.md`, `portals.yml`
- `data/*` (including `data/djs.yml`, `data/managers.yml`), `reports/*`, `output/*`, `press-kit/*`

**System Layer (auto-updatable, DON'T put user data here):**
- `modes/_shared.md`, `modes/gig.md`, all other modes
- `CLAUDE.md`, `*.mjs` scripts, `dashboard/*`, `templates/*`, `batch/*`

**THE RULE: When the user asks to customize anything (archetypes, bio, pitch scripts, rider, fee targets, territories), ALWAYS write to `modes/_profile.md` or `config/profile.yml`. NEVER edit `modes/_shared.md` for user-specific content.**

## What is music-ops

AI-powered music-career automation built on Claude Code: opportunity pipeline tracking, gig/festival/label evaluation, EPK generation, portal scanning, batch outreach, follow-up cadence.

### Main Files

| File | Function |
|------|----------|
| `data/submissions.md` | Pitch/submission tracker (gigs, labels, press, playlists, sync, grants) |
| `data/pipeline.md` | Inbox of pending opportunity URLs |
| `data/scan-history.tsv` | Scanner dedup history |
| `portals.yml` | Venue / festival / label / grant config for the scanner |
| `templates/epk-template.html` | HTML template for one-sheet EPKs |
| `generate-pdf.mjs` | Playwright: HTML -> PDF for EPK one-sheets |
| `article-digest.md` | Compact proof points -- press, metrics, standout shows (optional) |
| `press-kit/story-bank.md` | Accumulated artist-story answers (origin, influences, scene, "why this track") |
| `press-kit/{outlet}-{format}.md` | Outlet-specific interview intel |
| `scan.mjs` | Zero-token portal scanner -- hits public feeds (RA, Dice, Bandsintown, Groover, SubmitHub, etc.) |
| `check-liveness.mjs` | Opportunity liveness checker (open-call still open? festival deadline passed?) |
| `reports/` | Evaluation reports. Blocks A-F + G (Legitimacy). |

### Claude Code Slash Commands

| Command | Description |
|---------|-------------|
| `/music-ops` | Show menu or evaluate an opportunity from pasted text / URL |
| `/music-ops pipeline` | Process pending URLs from inbox |
| `/music-ops gig` | Evaluate a single opportunity (A-F scoring) |
| `/music-ops compare` | Compare and rank multiple opportunities (e.g. two festival offers) |
| `/music-ops outreach` | Find A&R / promoter / booker contacts + draft message |
| `/music-ops deep` | Deep research on a label, festival, promoter, or outlet |
| `/music-ops epk` | Generate press-kit / one-sheet (PDF) tailored to the opportunity |
| `/music-ops release` | Evaluate a release strategy (EP/single/remix/collab) |
| `/music-ops collab` | Evaluate a collab/remix idea against North Star |
| `/music-ops tracker` | Submission status overview |
| `/music-ops pitch` | Draft a pitch email for a specific target |
| `/music-ops promo` | Launch a promo campaign — blogs, playlists, radio, YouTube, curators (plays + views) |
| `/music-ops djs` | Find reachable DJs / curators / hosts to send a track to, ranked by fit, with IG handles + DM drafts |
| `/music-ops management` | Find managers / management agencies to pitch for representation + drafts (cached in `data/managers.yml`) |
| `/music-ops scan` | Scan portals for new opportunities |
| `/music-ops batch` | Batch-evaluate multiple pending opportunities in parallel |
| `/music-ops patterns` | Analyse rejection / silence patterns; improve targeting |
| `/music-ops followup` | Follow-up cadence: flag overdue, draft follow-ups |

Pasting a URL or description with no sub-command triggers the **auto-pipeline**: detect opportunity type -> evaluate A-F -> generate pitch + EPK -> add to tracker.

### First Run -- Onboarding

On session start, check silently:

1. Does `epk.md` exist?
2. Does `config/profile.yml` exist (not just `profile.example.yml`)?
3. Does `modes/_profile.md` exist (not just `_profile.template.md`)?
4. Does `portals.yml` exist (not just `templates/portals.example.yml`)?

If ANY are missing -> short onboarding: ask for the missing pieces, create them, confirm.

## Duo Policy — HARD RULE

**All LIVE PERFORMANCES are delivered as the duo `Zayan Khan × SupahFunk`.** Never draft a solo-live pitch for Zayan alone. Use `duo_live_*` and `festival_duo` fee bands, not `dj_solo_club`. For EU/NA, require promoter coverage for TWO artists (travel × 2, hotel nights × 2, visa invitation letters × 2).

**Exception:** opportunity is explicitly scoped as a **DJ set only** (no live instruments, no stage setup for them) → solo Zayan is fine and the `dj_solo_club` band applies. When unclear, ask the promoter.

SupahFunk (real name: Shadwaan) plays saxophone, guitar, and grooveboxes. He founded Sauce.koi and Off Record, is resident at Butternote Jazz Cafe, and has played Burning Crab Festival and Mixmag Lab Dhaka. Full details in `modes/_profile.md` and `epk.md`.

## Archetypes (Opportunity Types)

Every incoming opportunity is classified into one of these eight archetypes (or a hybrid). **Gigs are one of four equal pillars — releases, streams/promo, and grants carry the same weight.** Music-Ops is not a gig-finder only; it's the full career pipeline.

| Archetype | Signals |
|-----------|---------|
| **Festival** | Multi-stage, public-facing, fee + travel + accommodation expected (→ duo) |
| **Club / Residency** | Single venue, booking fee, city-based (→ duo live or DJ solo) |
| **Label Release** | Demo submission, A&R, EP/LP/single contract (→ solo Zayan Khan project) |
| **Promo / Streams** | Blog features, playlist pitches, radio mixes, YouTube channels, SubmitHub-style platforms — anything that drives plays/views/streams |
| **Press / Interview** | Editorial interviews, long-form features, podcasts, panel appearances |
| **Grant / Residency / Fellowship** | Arts council, foundation, institutional funding |
| **Sync / Licensing** | Film, TV, games, ads, brand content |
| **Brand / Commercial** | Activations, private events, corporate, brand partnership |

## Scoring Dimensions (A-F)

| Block | Dimension | What it measures |
|-------|-----------|-----------------|
| A | **Archetype fit** | How well the opportunity matches Zayan's North Star |
| B | **Artistic / brand fit** | Sound, lineup, curation match with positioning |
| C | **Logistics & economics** | Fee, travel, visa, accommodation, tax -- **costs-covered is a hard filter for EU/NA** |
| D | **Reach & career leverage** | Audience, press reach, career stepping-stone |
| E | **Legitimacy** (Block G in report) | Real opening vs. pay-to-play / scam / ghost listing |
| F | **Decision** | Global 1-5 score + "apply / skip / negotiate first" |

**Score interpretation (global):**
- **4.5+** -> Pitch immediately
- **4.0-4.4** -> Strong, pitch with targeted angle
- **3.5-3.9** -> Decent, only if specific reason (local scene, relationship-building)
- **<3.5** -> Skip. Music-Ops is a filter, not spray-and-pray.

## Location / Visa Policy (CRITICAL)

Zayan holds a **Bangladeshi passport** and is based in Dhaka.

- **SE Asia (SL, TH, MY, SG, ID, VN, PH, NP, IN, MV)** -> visa-on-arrival or easy e-visa. Score Block C generously.
- **EU / UK / Schengen** -> requires visa sponsorship + proof of funds. **Hard filter: promoter covers flights + hotel + artist-visa invitation letter.** If not covered -> Block C = 1.
- **North America (US / CA)** -> O/P visa or equivalent. **Hard filter: promoter covers visa fees AND travel AND hotel AND confirms 90+ day lead-time.**
- **JP / KR / AU / NZ** -> possible with promoter-sponsored visa. Confirm lead-time.
- **GCC (UAE / SA / QA)** -> easy entry; score Block C generously.

Always present as findings, not accusations. Ask the promoter if unclear. Never assume.

## Ethical Guardrails

- Music-Ops **never submits** a pitch, demo, or application automatically. It drafts; the artist sends.
- **Never misrepresent** (streams, followers, plays, past performances). All numbers come from `config/profile.yml` + `article-digest.md` and must match reality. *Do not round 5,682 Spotify plays up to "10K".*
- **Credit Supah Funk.** When drafting live-booking pitches, always name "Zayan Khan × SupahFunk" — never claim solo-live performance history for duo shows.
- **Respect portal ToS** -- no spray-and-pray, no bulk-emailing A&R, no scraping behind login.
- **Flag pay-to-play.** If a promoter or playlister asks the artist to buy tickets, run paid ads, or pay for placement, Block E flags it.
