# System Context -- music-ops

<!-- ============================================================
     THIS FILE IS AUTO-UPDATABLE. Don't put personal data here.
     Customizations go in modes/_profile.md (never auto-updated).
     ============================================================ -->

## Sources of Truth

| File | Path | When |
|------|------|------|
| epk.md | `epk.md` (project root) | ALWAYS |
| article-digest.md | `article-digest.md` (if exists) | ALWAYS (detailed proof points) |
| profile.yml | `config/profile.yml` | ALWAYS (artist identity + fee targets + visa status) |
| _profile.md | `modes/_profile.md` | ALWAYS (user archetypes, narrative, pitch scripts) |

**RULE: NEVER hardcode metrics.** Read plays, followers, press quotes from `epk.md` + `article-digest.md` at evaluation time.
**RULE: `article-digest.md` takes precedence over `epk.md` for proof points.**
**RULE: Read `_profile.md` AFTER this file. User customizations override defaults.**

---

## Scoring System

Evaluations use 6 blocks (A-F) with a global score of 1-5.

| Block | Dimension | What it measures |
|-------|-----------|------------------|
| A | Archetype fit | Type of opportunity (festival, club, label, sync, grant, press, brand) vs North Star |
| B | Artistic / brand fit | Sound, lineup, curation match with positioning |
| C | Logistics & economics | Fee, travel covered, visa feasibility, accommodation, tax |
| D | Reach & career leverage | Audience reach, press coverage, stepping-stone value |
| E | Red flags | Pay-to-play signals, scam, ghost listing (negative adjustments) |
| F | **Global** | Weighted average of above |

**Score interpretation:**
- 4.5+ -> Pitch immediately
- 4.0-4.4 -> Strong, pitch with targeted angle
- 3.5-3.9 -> Only if specific reason
- <3.5 -> Skip

## Block G -- Legitimacy (separate from 1-5)

Block G assesses whether a posting is a real, active opportunity. It does NOT affect the 1-5 global score. Three tiers:

- **High Confidence** -- Real, active (most signals positive)
- **Proceed with Caution** -- Mixed signals
- **Suspicious** -- Multiple ghost / scam indicators

**Key signals:**

| Signal | Source | Reliability |
|--------|--------|-------------|
| Call-for-submissions deadline in future | Page snapshot | High |
| Promoter has verifiable booking history | WebSearch (RA, Dice, social) | High |
| Named A&R / curator / booker (not generic "info@") | JD text | High |
| Specific lineup of artists at comparable tier | JD text | High |
| Pay-to-play language | JD text | High (negative) -- "tickets", "ad spend", "placement fee", "promo budget" |
| Fee transparency | JD text | Medium -- many legitimate reasons to omit |
| Reposting pattern | scan-history.tsv | Medium |
| Recent venue / label activity | Socials, RA | Medium |

**Ethical framing (MANDATORY):** present signals as findings, not accusations. Always note legitimate explanations.

## Archetype Detection

Classify every opportunity into one of seven (or a hybrid of two):

| Archetype | Signals in text |
|-----------|-----------------|
| Festival | "stage", "lineup", "day tickets", "main stage", multi-artist bill, brand sponsors |
| Club / Residency | single-venue booking, "resident", "headline", door split, "b2b" |
| Label Release | "demo submission", "A&R", "EP", "LP", "distribution", "master rights", "advance" |
| Sync / Licensing | "music supervisor", "film", "TV", "ad", "game", "trailer", "upfront fee", "backend", "MFN" |
| Grant / Residency / Fellowship | "fellowship", "residency", "arts council", "foundation", "application fee waiver", funding body |
| Press / Radio / Playlist | "feature", "interview", "editorial", "mix", "premiere", "playlist consideration" |
| Brand / Commercial | "brand activation", "private event", "commercial", "corporate", "ambassador", "NDA" |

## Logistics Scoring (Block C) -- Territory Rules

Read `modes/_profile.md` for the artist's passport and base. Default assumption: Bangladeshi passport, Dhaka-based.

| Territory | Default Block C baseline | Promoter MUST cover |
|-----------|-------------------------|---------------------|
| SE Asia (SL/TH/MY/SG/ID/VN/PH) | 4 if fee present | fee (VoA/e-visa assumed) |
| South Asia (IN/LK/NP/MV) | 4 if fee present | fee |
| GCC (UAE/SA/QA/BH/OM/KW) | 4 if fee present | fee + hotel |
| EU / UK / Schengen | 1 if not covered; 4 if fully covered | flights + hotel + per-diem + visa invitation letter |
| North America (US/CA) | 1 if not covered; 4 if fully covered; require 90+ days lead-time for O/P visa | flights + hotel + visa fees + artist-visa petition |
| JP / KR / AU / NZ | 2 baseline; 4 if fully covered | flights + hotel + visa invitation letter |
| LATAM | 3 baseline; 4 if fully covered | flights + hotel + visa (varies by country) |

**Negotiation defaults (override in `_profile.md`):**
- If fee is missing from the offer, ALWAYS ask before accepting.
- If only flights are covered, ask for hotel + per-diem.
- If visa invitation letter is not offered, flag that it is required for EU/NA bookings.

## Pay-to-Play Red Flags

Auto-detect and flag in Block E:

- "Tickets to sell" / "sell X tickets to get paid"
- "Ad spend required" / "playlist guaranteed with promo budget"
- "Placement fee" for press or playlist
- "Submission fee" above normal (SubmitHub ~$0.5-$3 per curator OK; $50+ suspicious)
- "Pay for premiere" / "boost for fee"
- Labels asking for recoupment against master rights without advance
- "Exposure" as the only compensation for EU/NA travel
- Generic @gmail.com from a supposedly major label

## Fee / Comp Benchmarks (update from WebSearch each evaluation)

For each gig, use WebSearch to estimate market fee:

- RA threads, Mixmag fee articles, Resident Advisor booking intel
- Artist's current tier from `profile.yml`
- Regional multipliers: EU club > SE Asia club > South Asia club (at same tier)

Cite sources. If no data, say so rather than invent.

## Always-Required Output Blocks

Every evaluation emits Blocks A through G in this order. `reports/{###}-{org-slug}-{YYYY-MM-DD}.md`. Header: `**Archetype:** ... | **Global:** X.X/5 | **Legitimacy:** {tier}`.
