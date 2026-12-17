# Mode: management -- Find managers / agency representation to pitch

Returns a ranked shortlist of artist managers and management agencies that would plausibly represent an artist like you. **Email-first** (or web form where that's the only public route), IG fallback only for SE Asia boutiques that operate by DM. Scoped to *reachable* mid-tier + regional shops — not mega-management (Three Six Zero, CAA) who don't read cold pitches.

## When to invoke

- You want management representation (not just a booking agent) — someone who shapes release strategy, booking strategy, career architecture
- You want to rebuild the mgmt target list because the last batch ghosted
- You want to add SE Asia / regional mgmt to an existing Western list

## Input

Any of:
- **Framing string** — `"versatile electronic producer"`, `"afro-house specialist"`, `"boundary-pushing electronic"`, `"SE Asia booking"`
- **Tier + territory** — `"mid-tier Western"`, `"SE Asia regional"`, `"mid-tier + SE Asia cold"`
- **Warmth level** — `"cold"` (default), `"warm"` (use only where you have a referral)
- **Refinement** — `"management SE Asia cold"`, `"management afro-house mid-tier"`, `"management UK boutique"`

## Output

Print a ranked shortlist in chat for quick queries. For a full campaign-style list with per-agency subjects + opening lines, write to: `output/management/{framing-slug}-{YYYY-MM-DD}.md`.

### Shortlist format

For each target, one row:

```
1. Agency — Location  (tier: boutique/mid/top) (territory)
   Roster fit: {one line, named artists that signal fit}
   Reach: Email={address or "form only" or "IG only"}, Web={url}
   Why this fits: {one line, your angle}
   Last interaction: {from managers.yml, or "new"}
```

Return 6–12 mgmt targets by default, mixed across:
- **Reachable mid-tier Western** (60%) — genre-fluid or electronic-specialist shops with public email
- **SE Asia regional** (30%) — Bangkok / KL / Singapore / Bali boutiques (often IG-only, flag this)
- **Stretch / form-only** (10%) — Heavy-hitters where a form submission is a long shot but zero downside

## Hard truths to flag before sending anything

Cold mgmt pitches have **~2-5% reply rates**. Before generating a list, surface these realities in the artifact:

1. **Versatility is the hardest thing to sell cold.** Most mid-tier managers want a one-line lane ("the afro-house guy", "the UKG guy"). "5 genres of electronic" signals unfocused to a stranger. If the framing is versatile, lean on **versatility-as-catalogue-depth** (years earned it, multiple projects = multiple revenue lanes) — and still warn the user some managers bounce on sight.

2. **SE Asia managers convert 10x better in person than cold.** The scene is small, relationship-driven, who-you-know. Bali boutiques, Bangkok shops, KL crews — an IRL intro at a gig converts >> cold email. Flag this: recommend holding SE Asia for IG DM / in-person at actual gigs unless the user specifically insists on cold email.

3. **Most SE Asia mgmt has no public cold-pitch inbox.** Operates by IG DM / referral. If no public email exists, flag as IG-only — do NOT guess an address.

4. **Genre-specialist shops ≠ mgmt shops.** Double-check each agency represents artists for career management, not just booking. A pure booking agency is a different mode (`/music-ops outreach`).

## Matching logic

### Step 1 — Check the cache first

Read `data/managers.yml` (user layer, gitignored). Pull targets where `territory` / `genres` / `tier` overlap the query.

If cache has ≥6 well-matched targets, skip research — just rank and return.

### Step 2 — Research fresh when cache is thin

Use WebSearch / WebFetch / Resident Advisor / IQ Magazine / Music Business Worldwide / agency websites. Heuristics for "reachable mid-tier mgmt":

- **Roster of 10–60 artists** — enough to be real, not so big that junior managers filter the inbox
- **Genre-fluid or electronic-specialist roster** — artists you'd genuinely want to share a shop with
- **Public `info@` or named-manager email** on the agency site
- **Recent press about the agency** — signings, deals, new offices = active and growing
- **SE Asia boutiques** — check IG for activity (posts, stories, DJ posters featuring their roster)

Skip:
- Mega-management (Three Six Zero, CAA, WME, UTA) unless user opts in with `--stretch`
- Agencies with rosters in a completely different lane (folk/Americana for electronic producer, corporate-events for career artists)
- Defunct or dormant agencies (no news >18 months, dead social)
- Management that's actually just an LLC wrapper for one artist

### Step 3 — Contact discovery

For each agency, find in this priority order:

1. **Named-manager email** if publicly listed (agent roster page / LinkedIn-confirmed)
2. **Agency `info@` email** — fine for cold-pitch, lower reply rate than named
3. **Web form** — last resort, rarely read but zero downside
4. **IG DM** — only for SE Asia boutiques that explicitly operate this way

**Never scrape behind login. Never guess an email.** If the site says "no unsolicited pitches" → respect it, flag as gated.

### Step 4 — Rank by fit × reachability

Score each candidate 1–5 on:
- **Roster fit** — are their artists in a lane that overlaps yours?
- **Reachability** — public email / form / active IG
- **Stage fit** — is their typical artist career stage close to yours? (1-5K monthly = peer; 50K+ monthly = aspirational; 500K+ = stretch)
- **Territory leverage** — do they open doors you can't open alone? (US festival circuit, EU club network, SE Asia regional)

Top of list = high on all four.

### Step 5 — Draft the pitch

**Common body** (reuse across batch, ~180 words):

- One opener referencing the roster artist / angle that matches THIS agency
- Identity: artist name, years active, total plays, project structure
- **What you're looking for:** management representation — booking + release + career, not just booking
- **Why you might be interesting** (3–4 bullets): catalogue depth / press credits / revenue lanes / territory bridge / current release cycle
- **Materials:** Spotify artist link, EPK web link, EPK PDF attached, latest track SoundCloud/private
- Close with "happy to send full EPK PDF or jump on a call" — no pressure close

**Per-agency customization:**
- Subject line references the roster-artist angle ("cross-genre electronic", "boundary-pushing", "underground electronic", "afro-house + wider")
- One opening line (before the identity paragraph) names 2-3 specific roster artists + why they made you reach out

**Never:**
- Mass-paste identical emails (managers talk to each other)
- Inflate streams or claim press that isn't yours
- Claim solo-live performance history for duo shows (see Duo Policy in `CLAUDE.md`)
- Guess at private emails
- Send to a "no unsolicited" inbox

### Step 6 — Update the cache

After the user confirms which targets to keep (`"save #1, #3, #5"`) or confirms sends (`log mgmt sends: ATC, Earth, Liaison, Alegria`), append those rows to `data/managers.yml`. Fields:

```yaml
- agency: "ATC Management"
  location: "London / LA / NY / CPH"
  tier: mid                        # boutique | mid | top
  territory: global                # SE-Asia | EU | UK | NA | global
  roster_fit: [cross-genre, electronic, boundary-pushing]
  named_artists: ["Nick Cave", "Amaarae", "The Smile", "Santigold"]
  email: "info@atcmanagement.com"  # or null
  ig: null                         # or "@handle"
  web: "https://atcmanagement.com"
  form_only: false
  last_contact: 2026-04-21
  last_pitch_framing: "versatile electronic producer"
  reply: null                      # null | no-reply | replied-no | replied-yes | meeting | signed
  notes: "Genre-fluid shop. Versatility-as-asset pitch lands better than electronic-specialist."
```

## Hard rules

- **Reachable only by default.** Don't seed the list with Three Six Zero / CAA / WME unless user opts in with `--stretch`.
- **Public contact only.** Agency site / LinkedIn-confirmed / label contact page. Never scrape behind login. Never guess.
- **Email-first for Western, IG-acceptable for SE Asia boutiques.** Flag the difference clearly in the artifact.
- **Flag SE Asia cold-pitch risk.** Small scene, reputational downside if it reads desperate. Recommend holding for IRL / IG DM at actual gigs unless user insists.
- **One coherent framing per batch.** Don't pitch the same agency as "afro-house specialist" and "versatile electronic" in the same week — pick one and stick.
- **Never send on behalf.** Music-ops drafts; user sends. Always.
- **Log everything.** Every pitch drafted / sent goes into `data/managers.yml` with `last_contact` and `last_pitch_framing`, so `/music-ops patterns` can analyze reply rates by tier / territory / framing.
- **Verify before recommending.** Cache entries can go stale. If the last_contact is >6 months old, re-verify the agency still exists, still has the named contact, still accepts cold pitches before reusing the entry.

## Tier definitions

- **boutique** = 5-20 artists, one-to-two named managers, often IG-DM-reachable (SE Asia / peer-scene)
- **mid** = 20-80 artists, multiple offices, public `info@` — the sweet spot for cold pitches
- **top** = 80+ artists OR one mega-artist (stretch only, use `--stretch` flag)

## Related modes

- **`/music-ops outreach`** — generic contact-finding for bookers / promoters / A&R. `management` is specifically representation pitches.
- **`/music-ops pitch`** — generic pitch drafter. `management` wraps it with mgmt-specific framing + cache.
- **`/music-ops patterns`** — after 3+ rounds of mgmt outreach, analyze which tiers / territories / framings reply vs ghost.
- **`/music-ops followup`** — 10-day silence cadence follow-up drafts for un-replied mgmt pitches.
