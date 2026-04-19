# Mode: scan -- Portal scanner

`scan.mjs` is a zero-LLM-token scanner. It reads `portals.yml`, hits public URLs, detects open-call signals, and appends new opportunities to `data/pipeline.md`.

## What it scans (configured in `portals.yml`)

| Category | Method |
|----------|--------|
| `festivals` | Homepage open-call signal detection (regex on plain text) |
| `label_demo_pages` | Demo submission signal detection |
| `grants` | Grant/residency open-call signal detection |
| `sync` | Sync brief/open-call signal detection |

**Skipped** (reference-only, used by `/music-ops promo` + `/music-ops outreach`):
- `festival_feeds`, `press`, `playlist_platforms`, `blog_targets`, `radio_and_mix_series`, `playlist_and_curator_engines`, `youtube_channels`

**Skipped** (requires LLM):
- `search_queries` → run `/music-ops scan` for WebSearch coverage

## Usage

```bash
node scan.mjs                        # scan all enabled categories + portals
node scan.mjs --dry-run              # preview, no file writes
node scan.mjs --portal "MUTEK"       # scan a single portal (substring match)
node scan.mjs --category grants      # scan a single category
node scan.mjs --territory SE_ASIA    # filter by territory group
node scan.mjs --territory TH         # filter by country code
node scan.mjs --no-browser           # HTTP-only, skip Playwright fallback
```

### Territory groups

| Group | Countries |
|-------|-----------|
| `SE_ASIA` | TH, SG, MY, ID, VN, PH, LK, MM, KH, LA |
| `SOUTH_ASIA` | IN, BD, NP, PK, MV |
| `EU` | DE, UK, NL, ES, FR, IT, PL, RS, ... |
| `NA` | US, CA, MX |
| `GCC` | AE, SA, QA, BH, KW, OM |

Unknown `--territory` values are treated as literal country codes (case-insensitive).

## Output

- New opportunities appended to `data/pipeline.md` under `## Pendientes`.
- Line format: `- [ ] <url> | <source> | <title> | <archetype> | <territory>`
- Dedup via `data/scan-history.tsv` + `data/pipeline.md` + `data/submissions.md`.
- Summary: categories scanned, portals reached, opportunities found, dedup, errors.

## Browser fallback

The scanner tries plain HTTP first (fast). When a site returns 403/timeout/error, it falls back to **Playwright headless Chromium** to render the page. This handles most anti-bot protection.

- `--no-browser` disables the fallback (HTTP-only mode, faster but fewer sites reached)
- Browser adds ~5-15s per fallback request; plain HTTP takes <1s

## Rules

- Respect portal ToS. No scraping behind login. Use published HTML where permitted.
- Rate-limit: per-host serialization with 2s delay between requests on the same domain.
- Up to 8 hosts processed in parallel.
- Skip expired (past deadline) — `check-liveness.mjs` handles.
