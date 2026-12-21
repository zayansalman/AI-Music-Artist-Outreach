# Mode: outreach -- Find the right person + draft first touch

Power move for cold targets. Steps:

## Step 1 -- Identify the named person

Use WebSearch + the org name. Priority order:
1. **Named booker / A&R / editor / music supervisor** -- check RA (booker field), label About page, LinkedIn, masthead, Discogs credits.
2. **Public @ handle of that person** on IG / Twitter / Bluesky.
3. **Direct email**, only if it is published (site, Discogs, press page). Never infer or guess an address from a domain pattern.
4. **Warm-intro path** -- does the artist's network (see `config/profile.yml` connections) include any 1st-degree contact at this org?

Output: **Best contact** + **Backup contact** + **Confidence level** (High / Medium / Low).

## Step 2 -- Gather personalization signals

WebSearch for:
- The person's latest 3 bookings / signings / editorial picks / features
- Their stated aesthetic (quotes from interviews, RA Exchange episodes, podcasts)
- Recent posts / likes on IG / Twitter -- what are they into right now?
- Upcoming calendar (any gap where the artist could plug in?)

## Step 3 -- Draft the first touch

Two versions:
- **LinkedIn DM / IG DM** -- max 60 words. Subject-line-tight.
- **Email** -- use `modes/pitch.md` structure, 180-word cap.

Both must:
- Name-drop ONE specific recent thing they did (not generic).
- Connect the artist's positioning to that specific thing.
- Make a clear, small ask (not "let's chat" -- "can I send you a 20-min mix?").

## Step 4 -- Log it

Log it through `batch/tracker-additions/{###}.tsv` and `node merge-tracker.mjs` with status `Drafted`. After the artist sends it, set Status to `Sent` and fill the `Sent` date; `node followup-cadence.mjs --summary` will then time the nudges. Put the channel in Notes.

## Rules

- NEVER scrape behind a login or bypass a contact form.
- If the org only publishes `info@` or a web form, use the web form -- don't manufacture a personal address.
- If the person's email is not publicly findable, draft the LinkedIn version instead and flag it.
