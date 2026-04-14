# Mode: scan -- Portal scanner

`scan.mjs` is a zero-LLM-token scanner. It hits public feeds and appends new opportunities to `data/pipeline.md`.

## What it scans (configured in `portals.yml`)

1. **Festival + club feeds** -- Resident Advisor events feed by city, Dice events feed, Bandsintown, RA booker pages.
2. **Open-call databases** -- Open-Call.art, ArtsAdmin, Transartists, TCG OPPS, Music Moves Europe, British Council open calls.
3. **Label demo portals** -- scraped from each label's submission page (where public), or inbox-forms lists.
4. **Sync opportunities** -- Musicbed open calls, Songtradr briefs (where feed available), Artlist open calls.
5. **Grant + residency feeds** -- ACE, Prince Claus, New Music USA, Asian Cultural Council, Goethe.
6. **Press / playlist** -- SubmitHub campaign browser, Groover, Musosoup, IndieMono submission windows.

## Usage

```bash
node scan.mjs                    # scan all enabled portals
node scan.mjs --dry-run          # preview, no file writes
node scan.mjs --portal "RA-BKK"  # scan a single portal
node scan.mjs --territory EU     # filter by territory
```

## Output

- New opportunities appended to `data/pipeline.md`.
- Dedup via `data/scan-history.tsv`.
- Summary: "X new, Y filtered out, Z already tracked."

## Rules

- Respect portal ToS. No scraping behind login. Use published RSS / public APIs / HTML where permitted.
- Rate-limit: default 10s between requests per domain.
- Skip expired (past deadline) -- `check-liveness.mjs` handles.
