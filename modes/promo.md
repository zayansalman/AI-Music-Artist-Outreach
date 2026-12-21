# Mode: promo -- Launch a promo campaign for a track / EP / remix

Drives **plays, views, streams** — the third equal pillar alongside gigs, releases, grants.

## When to invoke

- A release is ~3–4 weeks out and needs editorial + playlist pitching
- A track needs a push — blogs, curated playlists, radio, YouTube channels
- A mix / DJ set needs placement (NTS, Rinse, regional radio, podcast mix series)
- An evergreen catalogue track needs re-activation

## Input

Any of:
- Track / EP title + release date + platform link
- A specific target list ("pitch X track to 10 house curators")
- "Full campaign for [release]" — I'll assemble a multi-channel plan

## Output

Write to: `output/promo/{release-slug}/campaign-{YYYY-MM-DD}.md`

Structure:

### Block A — Release summary
- Title, project or alias (from `projects` in `config/profile.yml`), release date, label if any, genres
- Elevator line (one sentence describing the track for curators)
- Reference artists / playlists / scenes the track sits in
- Assets ready: ISRC, album art (3000×3000), Spotify/SC links, press photo, bio (80w), one-sheet

### Block B — Target list
Segment by channel, ranked by fit:

**Editorial / Blog targets** (fit 1-5)
- Homegrown India — South Asian electronic, strong past fit
- Border Movement — regional electronic editorial
- Wild City — India tastemaker
- Mixmag / Mixmag Asia — South Asian Series fit
- DJ Mag / Resident Advisor / Beatportal — tier stretch
- EKM.CO / Earmilk / Sidekick Music / This Song Is Sick / Run The Trap — broad electronic blog pool
- Magnetic Magazine / Your EDM / O.cult / Rolling Stone India — add per genre

For each: contact URL, submission form vs direct email, lead-time, past coverage of similar artists, realistic placement probability.

**Playlist targets** (Spotify editorial + independent curators)
- Spotify editorial via Spotify for Artists (pitch 3–4 weeks pre-release) — always do this
- Independent curators via: SubmitHub, Musosoup, SubmitLink, Groover, Playlist Push, DropTrack, Soundplate, INDIEMONO
- Direct-relationship curators (build over time)

For each: avg placement rate, cost, curator list relevance to genre, genre tag to use.

**Radio / mix series**
- Regional: Radio Shadhin 92.4, Colors FM
- Global online: NTS Radio, Rinse FM, Worldwide FM, Kiosk Radio, Cashmere
- Tier stretch: BBC Radio 1 Dance (Pete Tong demo inbox), Boiler Room Open Mic
- Podcast mix series: Sunset Studio Podcast (already featured), Crack Magazine podcast, XLR8R podcast, DJ Mag mix series

**YouTube channels / curator uploads**
- Mrdeepsense (past feature ✅), Majestic Casual adjacent, The Sound You Need, Selected, Chill Nation/Trap Nation etc.

**Sync pitch (light-touch, catalogue exposure)**
- Musicbed, Artlist, Songtradr, Marmoset — non-exclusive upload

### Block C — Schedule (T-minus timeline)
| Day | Action |
|-----|--------|
| T-28 | Upload to distributor; Spotify for Artists editorial pitch |
| T-21 | Start blog outreach (personalized) — 8-12 blogs |
| T-14 | Playlist pitch wave: SubmitHub campaign + 3-5 direct curator emails |
| T-10 | Radio / mix-series outreach |
| T-7 | Social content assets ready (teaser, audiogram, lyric video if vocal) |
| T-3 | Final reminder nudge to blogs that expressed interest |
| T-0 | Release day — cross-platform share, tag curators who said yes |
| T+3 | Round-one follow-up on unopened pitches |
| T+10 | Stream audit — where did plays come from? Which pitches worked? |
| T+14 | Second wave: re-pitch blogs that missed first round with "here's what's happened" angle |
| T+30 | Document in `data/submissions.md`; update `patterns` data |

### Block D — Drafts (short, numbered)
For each target segment, ready-to-send templates personalized with:
- The artist's identity (from `config/profile.yml` and `epk.md`)
- Track-specific hook (one specific, truthful detail about the track)
- Platform-specific ask (feature / playlist add / premiere / mix slot)
- 180-word cap; no false flattery; no stream inflation

**Example blog pitch (shape):**
> Subject: [Artist] ([city]) — new [genre] cut / [outlet that covered an earlier release]
> Hi [editor], short note — I'm [Artist], [city]-based [genre] producer ([years] years, [plays figure from profile.yml]). You've covered my previous work [link], thought you might like this next one. [Track name] drops [date] — [one-sentence hook: e.g. "house cut built around a sampled tram bell, 124bpm, nods to two artists the editor has covered"]. Private link: [URL]. Happy to send stems / interview / premiere window if it clicks. — [first name]

**Example playlist curator pitch:**
> Subject: [Track] for [Playlist name]
> Hi — [Artist] here, [city] [genre] producer. Submitting [track] for [playlist] — sits alongside [2 reference artists already on the playlist]. Spotify: [URL]. Thanks for a listen.

### Block E — Budget & tracking
- **SubmitHub premium credits:** target spend $[X], expected yield [Y] placements
- **Musosoup / Groover / Playlist Push:** if used
- **Paid ad amplification:** only for tracks already gaining traction (Meta + YouTube)
- **Tracking:** every pitch logged to `data/submissions.md` with a status from `templates/states.yml` (Drafted, Sent, In conversation, Featured, Ghosted, Declined (them)) and the channel in Notes, via `batch/tracker-additions/` and `node merge-tracker.mjs`

### Block F — Success metrics
For each track: starting plays, 30-day target, 90-day target, driver channels. Be honest — if the track is a catalogue cut not a single, target 500 new Spotify plays + 1 blog feature, not 10K streams.

## Hard rules
- **Never inflate metrics** — pull numbers from `config/profile.yml`. A career-wide total is fine as a career-wide total; never present it as plays on this track.
- **Never pay-to-play editorial.** Flag any blog/playlist asking for upfront cash with no listener guarantee.
- **Flag pitches that require the artist to follow / subscribe** to the curator — it's a signal of a scam curator network.
- **One project per release.** Other aliases and past projects are context and credentials, not the release being pitched (check `projects` in `config/profile.yml` for the primary one).
- **Honor portal ToS** — no spray-and-pray, no scraping gated curator contacts, no bulk-emailing Spotify editorial.
