# Mode: pitch -- Draft a pitch message

Given a target (label, promoter, press outlet, playlist curator, sync house, grant panel), produce a pitch email using the artist's narrative from `modes/_profile.md`.

## Input

One of:
- An opportunity URL / text (auto-detect target type from context)
- A target name (e.g. a label, club, magazine or radio show by name)
- A report number from `reports/` (pull context from the existing evaluation)

## Pitch Structure (adapt length per channel)

**Subject line** -- signal-packed, 40-60 chars:
- Label: `Demo -- [Artist] -- [EP title or mood] -- [regional hook]`
- Promoter: `[Artist] booking enquiry -- [date] -- [territory]`
- Press: `[Release] premiere / feature pitch -- [artist] ([angle])`
- Playlist: `[Track] submission -- [genre tag] -- [artist]`
- Grant: `Application: [project title] -- [artist]`
- Sync: `Sync-ready catalogue -- [artist] -- [mood tags]`

**Opening (1 sentence)** -- hook from `_profile.md` cross-cutting advantage.
**Paragraph 1 (why you, why them)** -- 2-3 sentences mapping artist positioning to their specific roster / lineup / editorial angle.
**Paragraph 2 (what's on offer)** -- what the artist is pitching (demo, booking, feature, mix, tracks).
**Proof (3 lines)** -- top metric, top press quote, top recent credit. No padding.
**Ask (1 sentence)** -- specific, easy-to-say-yes-to.
**Links block** -- EPK, demo / mix, Spotify, Bandcamp, Instagram. Private SoundCloud for unreleased where relevant.
**Sign-off** -- artist name + management or self, email, phone, base city and country from `config/profile.yml`.

## Rules

- Max 180 words for cold outreach. 250 for warm intros.
- NEVER lie about plays, press, credits, or prior gigs. Numbers come from `profile.yml` / `article-digest.md`.
- Live-booking pitches obey `live_performance` in `config/profile.yml`: if `duo_required_for_live` is true, name the partner and never pitch a solo live show (a DJ set explicitly scoped as DJ-only is fine).
- Do not send. The artist reads, edits and sends. After they say they sent it, set Status to `Sent` and fill the `Sent` date.
- NEVER use "sir/madam". Use the named person if known; use a scene-specific address if not ("Hi [label] team").
- NO emoji. NO exclamation marks beyond one.
- Attach one hero image (press shot) and one audio link max.
- Include a fee-and-coverage question ONLY for booking-archetype pitches (festival, club, brand). Labels/press/playlists: NO fee talk in first touch.

## Outputs

1. Write the pitch to `output/pitches/{YYYY-MM-DD}-{target-slug}.md`.
2. Log it: write `batch/tracker-additions/{###}.tsv` (target, archetype, territory, score, `Drafted`, report link, notes) and run `node merge-tracker.mjs`. If the target is already in the tracker, change that row's Status to `Drafted` instead.
3. Show the pitch to the artist with 3 subject-line alternatives + a 1-sentence "why this angle" note.
4. Offer to also generate a tailored one-sheet EPK (`/music-ops epk`).
