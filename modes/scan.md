# Mode: scan -- Portal scanner

`scan.mjs` costs no AI tokens. It reads `portals.yml`, fetches public pages, detects open-call wording, and adds new finds to `data/pipeline.md` and `data/scan-history.tsv`.

## What it scans (configured in `portals.yml`)

| Category | Looks for |
|----------|-----------|
| `festivals` | open-call or submission wording on the festival page |
| `label_demo_pages` | demo submission wording |
| `grants` | open call or application wording |
| `sync` | sync brief or open call wording |

Reference-only (used by `promo`, `djs` and `outreach`, not scanned): `festival_feeds`, `press`, `playlist_platforms`, `blog_targets`, `radio_and_mix_series`, `playlist_and_curator_engines`, `youtube_channels`. `search_queries` need an AI search: run `/music-ops scan` and work through them.

## Usage

```bash
node scan.mjs --dry-run                 # preview, writes nothing
node scan.mjs                           # scan all enabled portals
node scan.mjs --category grants         # one category
node scan.mjs --portal "MUTEK"          # one portal (substring)
node scan.mjs --territory EU            # a group: SE_ASIA, SOUTH_ASIA, EU, NA, GCC
node scan.mjs --territory PT            # or a country code
node scan.mjs --no-browser              # plain HTTP only
```

Unknown flags are refused (exit 2) so a typo never runs a full scan by accident.

## Output

- New lines under `## Pending` in `data/pipeline.md`: `- [ ] <url> | <source> | <title> | <archetype> | <territory>`
- Dedup against `data/scan-history.tsv`, `data/pipeline.md` and `data/submissions.md`. The same page under a different spelling (www, tracking parameters, trailing slash) counts as seen.
- Summary: categories, portals reached, found, already tracked, errors.

## Good manners (built in, not optional)

- Reads each site's `robots.txt` and skips what it disallows.
- Identifies itself honestly. Gives up at a captcha or bot check; it never gets around one.
- One request at a time per host, 2 seconds apart; up to 8 hosts at once.
- Only public http(s) pages. Never anything behind a login. Never private network addresses.
- Headless browser is only a fallback for pages that need JavaScript.

Next step: `/music-ops pipeline` to score what the scan found. Expired calls are dropped by the open-call wording check; read the page before you pitch.
