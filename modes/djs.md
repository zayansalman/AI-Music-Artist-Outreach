# Mode: djs -- Find reachable DJs / curators / hosts to send a track to

Returns a ranked shortlist of DJs (and label bosses, radio hosts, podcast hosts) who would plausibly play a track like yours in sets / mixes / shows. **Instagram-first**, email if public. Scoped to *reachable* people — mid-tier, peers, people who actually reply — not aspirational top-tier who never will.

## When to invoke

- A new track is finished (or close) and you want a DJ-support list
- You want to know who plays your genre in a specific territory
- You want to rebuild the outreach list because the last batch ghosted

## Input

Any of:
- **Genre string** — `"afro house 120bpm"`, `"organic house, downtempo, sax lead"`, `"Middle-Eastern electronic 100bpm"`
- **Track description** — `"jazzy downtempo, 95bpm, dusty drums, live sax, half-time hook"`
- **Track file / private link** — I'll extract genre/BPM/mood and match
- **Refinement** — `"djs SE Asia house 120-124"` (narrow by territory), `"djs afro house UK mid-tier"` (tier + region)

## Output

Print a ranked shortlist in chat (don't write a report file for a simple query). For a full campaign-style list, write to: `output/djs/{release-slug}-{YYYY-MM-DD}.md`.

### Shortlist format

For each DJ, one row:

```
1. @handle — Name  (tier: peer/mid/top) (territory)
   Style fit: {one line, why this DJ}
   Reach: IG={yes/no}, Email={address or "DM only"}, Label={if runs one}
   Set moment: {timestamped set link + the track playing there, or "none found"}
   Last interaction: {from djs.yml, or "new"}
   DM draft: {80-140 chars, track-specific, name-a-detail they care about}
```

Return 8–15 DJs by default, mixed across tiers (60% peer, 30% mid, 10% top stretch — even though the user asked for reachable only, a 10% tier stretch for the occasional "maybe they'll bite" is fine; flag it clearly).

## Matching logic

### Step 1 — Check the cache first

Read `data/djs.yml` (user layer, gitignored). Pull DJs where `genres` overlap the query genre/tag set.

If cache has ≥8 well-matched DJs, skip research — just rank and return.

### Step 2 — Research fresh when cache is thin

Use WebSearch / WebFetch / Bandcamp / Resident Advisor / Beatport / SoundCloud to find DJs matching the genre. Heuristics for "reachable mid-tier":

- **IG follower count 3K–80K** — high enough to matter, low enough that DMs actually get read
- **Posts 1×/week+** — active account, not dormant
- **Recent DJ sets published** (SoundCloud / Boiler Room / b2b / NTS / Rinse / regional) in the past ~12 months
- **Runs a small label, residency, or mix series** — likely to cross-promote
- **Sets that include tracks ≤10K plays** — shows they break unknown records
- **Replies to DMs** — hard to verify, but look at comment replies on recent posts as a proxy

Skip:
- Top-tier untouchables (Black Coffee, DJ Koze, Solomun) unless user opts in with `--stretch`
- Dormant accounts (last post >6 months)
- Promoters / agencies pretending to be DJs
- Clear paid-playlist / fake-follower accounts

### Step 3 — Contact discovery

For each DJ, find in this priority order:

1. **Instagram handle** (primary — user preference)
2. **Booking email** from IG bio / website / label contact page
3. **Bandcamp contact** — often has personal email for small-artist DJs
4. **Label email** if they run one — often the same person
5. **Submission form** (Groover / SubmitHub links if they accept there)

**Never scrape behind login.** Only public contact info. If email isn't public, say `Email: DM only` — do not guess.

### Step 3b — Find a set moment

For each DJ, look for a moment in a recent public set where they played something close to the user's track. A DM that points to it shows the user listened.

- Use published evidence: a timestamped tracklist (1001Tracklists, the video or mix description) or a timestamped comment naming the track.
- Open the page and confirm the DJ, the track and the time. Link to the moment where the platform allows it (YouTube `?t=`, SoundCloud `#t=`), otherwise give the link and write the time next to it.
- **Never guess or build a timestamp.** If nothing can be confirmed, write `Set moment: none found`. That does not drop the DJ.
- A tracklist shows what was played, not how it sounds. Tell the user to play the moment before sending.

### Step 4 — Rank by fit × reachability

Score each candidate 1–5 on:
- **Style fit** — does your track sound like what they play?
- **Reachability** — active account, replies, size-appropriate
- **Mutual context** — same scene, same label family, played the same festival, follows an artist who follows you

Top of list = high on all three.

### Step 5 — Draft a DM per DJ

One or two sentences. Reference something specific about *them*. If Step 3b found a set moment, lead with it and put the link in the DM (the link does not count toward the length). Never mention a moment that was not confirmed. Format:

> Hey [name] — made a [genre + one-detail] cut, thought it'd sit alongside your [recent set / label track / residency]. 2-min private listen? [SC/Dropbox link]

**Never**:
- Mass-paste the same DM (IG shadow-bans this)
- Inflate streams (use numbers from `config/profile.yml` + `article-digest.md`)
- Claim to be solo-live when it's the duo (see Duo Policy in `CLAUDE.md`)
- Tag the DJ publicly unless they've engaged first
- Send the full track — private SC / Dropbox / wetransfer only

### Step 6 — Update the cache

After the user confirms which DJs to keep (`"save #1, #3, #7"`), append those rows to `data/djs.yml`. Fields:

```yaml
- handle: "@dj_tennis"
  name: "DJ Tennis"
  tier: mid                 # peer | mid | top
  territory: EU
  genres: [melodic-house, organic-house, downtempo]
  email: bookings@lifeanddeath.com    # or null if DM-only
  bandcamp: null
  label: "Life and Death"
  last_contact: 2026-04-20
  last_track_sent: "Example Track (Artist Name)"
  reply: null               # null | no-reply | replied-no | replied-yes | played-it
  notes: "Plays a lot of jazz-electronic"
  set_ref: null             # confirmed set link with timestamp, or null
```

## Hard rules

- **Reachable only by default.** Don't seed the list with Black Coffee / DJ Koze / Maceo Plex unless user opts in with `--stretch`. They won't reply; it clutters the shortlist.
- **Public contact only.** IG bio / website / Bandcamp / label page. Never scrape behind login. Never guess an email.
- **Instagram first.** Unless the DJ explicitly says "demos only to {email}" on their bio, lead with IG.
- **Honor per-DJ submission rules.** If bio says "no demos via DM" → skip IG, use email. If bio says "Groover / SubmitHub only" → route through that.
- **Genre honesty.** If a DJ plays melodic techno and your track is jazz-downtempo, don't force-fit them just to pad the list. 8 good matches > 15 mediocre.
- **Credit honestly.** If the track is a collaboration or a duo release (see `projects` and `live_performance` in `config/profile.yml`), say so in the DM; never claim solo authorship of shared work.
- **Never send on behalf.** Music-ops drafts the DM; user sends it manually.
- **Log everything.** Every DM drafted / sent goes into `data/djs.yml` with `last_contact` and `last_track_sent`, so the next query can dedup and so `/music-ops patterns` can analyze reply rates.

## Related modes

- **`/music-ops promo`** — full multi-channel campaign (blogs / playlists / radio / YouTube). `djs` is a focused subset for peer-DJ support.
- **`/music-ops outreach`** — generic contact-finding for any target type (label A&R, festival booker, etc.). `djs` is narrower and returns DMs not pitch emails.
- **`/music-ops patterns`** — after 3+ rounds of DJ outreach, analyze which tiers / territories / genres reply vs ghost.
