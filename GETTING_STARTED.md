# Getting Started with Music-Ops

You've got a fully-seeded music-career AI pipeline. Here's how to light it up.

## 1. Push to GitHub (one-time)

The repo is already git-initialised with your first commit. To push it to your GitHub:

```bash
cd "~/Documents/Claude/Projects/Artist EPK/music-ops"

# Option A: using the gh CLI (recommended)
gh repo create music-ops --public --source=. --remote=origin --push

# Option B: manual — create an empty repo on github.com first, then:
git remote add origin https://github.com/<your-username>/claude-code-music-career.git
git branch -M main
git push -u origin main
```

## 2. First-run setup

```bash
cd "~/Documents/Claude/Projects/Artist EPK/music-ops"

# Install dependencies
npm install
npx playwright install chromium

# Copy the example configs into their live locations
cp config/profile.example.yml config/profile.yml
cp templates/portals.example.yml portals.yml
cp modes/_profile.template.md modes/_profile.md  # if not already present

# Sanity check
node doctor.mjs
```

Your identity is already pre-seeded in `epk.md`, `config/profile.example.yml`,
and `modes/_profile.md` based on your artist profile (Dhaka-based electronic
producer, BD passport, 500K+ plays, UK background, Naya Beat / SE-Asia /
EU-costs-covered priorities). Review and tweak.

## 3. Run it in Claude Code

```bash
cd "~/Documents/Claude/Projects/Artist EPK/music-ops"
claude
```

Inside Claude Code, try:

```
/music-ops                             # show the menu
/music-ops scan                        # scan portals for fresh opportunities
/music-ops gig                         # evaluate one opportunity interactively
/music-ops epk                         # generate your one-sheet PDF
/music-ops pitch                       # draft a targeted pitch
/music-ops outreach                    # find A&R/booker contacts + draft first-touch
/music-ops tracker                     # see your submission state
```

Paste a URL (a festival call, label demo page, promoter email, grant listing)
with no sub-command and it'll auto-pipeline: detect archetype → evaluate A-F
→ draft pitch → draft EPK → log to tracker.

## 4. Your territory/visa policy (already wired in)

Music-Ops knows:

- **South Asia + SE Asia + GCC** → easy entry, score logistics generously
- **EU / UK / Schengen** → HARD filter: promoter must cover flights + hotel
  + artist-visa invitation letter. Otherwise Block C = 1, report flags it.
- **North America** → HARD filter: promoter must cover visa fees + travel +
  hotel + confirm 90+ days lead time for O/P visa.
- **JP / KR / AU / NZ** → possible with promoter-sponsored visa; confirm lead-time.

## 5. What's seeded vs what you customize

**Seeded (ready to use):**
- 23 city RA feeds, ~35 festivals, 20 labels, 15 grants, 6 sync houses,
  17 press outlets, 6 playlist platforms — all in `templates/portals.example.yml`
- Your EPK markdown + brand palette (dark/neon-lime/Space Grotesk)
- Archetype priorities + fee targets per territory bucket
- Hybrid producer/DJ positioning across Club / Festival / Label / Sync / Press / Grant

**Edit in `modes/_profile.md` (your personalization layer):**
- Exit narrative, pitch scripts, label/press/grant shortlists
- Negotiation scripts, fee floors, rider

**Never edit (system layer — auto-updates wipe your edits):**
- `modes/_shared.md`, `modes/gig.md`, other modes, `*.mjs`, `CLAUDE.md`

## 6. Daily loop

```
/music-ops scan         # Monday: scan portals
/music-ops batch        # evaluate everything in the inbox
/music-ops tracker      # see what's in play
/music-ops followup     # Friday: flag overdue, draft follow-ups
/music-ops patterns     # monthly: analyse rejection silence patterns
```

That's it. Music-Ops is a filter, not a spray-and-pray tool — expect it to
skip more than it ships.
