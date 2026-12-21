# Batch processing

Score many opportunities at once with headless Claude workers. Each worker reads one URL and returns one line. The runner turns those lines into tracker rows. Workers are read-only (they can read files and fetch pages, nothing else) and never draft a pitch or send anything.

## Quick start

1. Put opportunities in `batch/batch-input.tsv` (tab-separated, header line optional):

   ```tsv
   id	url	source	notes
   1	https://example-festival.com/open-call	scan	
   2	https://example-label.com/demos	scan	priority
   ```

2. Preview:

   ```bash
   ./batch/batch-runner.sh --dry-run
   ```

3. Run:

   ```bash
   ./batch/batch-runner.sh --parallel 3
   ```

4. Results are merged into `data/submissions.md` and checked with `verify-pipeline.mjs` at the end.

## Options

| Flag | Default | What it does |
|------|---------|--------------|
| `--parallel N` | 1 | Workers at once |
| `--dry-run` | off | Show what would run |
| `--retry-failed` | off | Only retry failures that have attempts left |
| `--max-retries N` | 2 | Attempts per URL before giving up |
| `--start-from N` | 0 | Skip ids below N |

## Files

| File | Purpose |
|------|---------|
| `batch-input.tsv` | Your list (private, not committed) |
| `batch-state.tsv` | Per-id status, so a stopped run resumes |
| `tracker-additions/` | One file per scored URL, merged by `merge-tracker.mjs` into `merged/` |
| `logs/` | Worker error output |
| `batch-prompt.md` | The worker's instructions |

Rows under 3.5 are logged as `Skipped`; the rest as `Evaluated`. Use `/music-ops gig` for a full evaluation of the best ones.
