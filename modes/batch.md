# Mode: batch -- Score many opportunities in parallel

For 5 or more opportunities. `batch/batch-runner.sh` runs one headless `claude -p` worker per URL with `batch/batch-prompt.md`. Each worker returns one line; the runner turns it into a tracker-additions file.

```bash
./batch/batch-runner.sh --dry-run        # list what would run
./batch/batch-runner.sh --parallel 3     # run, 3 at a time
./batch/batch-runner.sh --retry-failed   # only the failures
```

Input is `batch/batch-input.tsv`: `id<TAB>url<TAB>source<TAB>notes`. State is kept in `batch/batch-state.tsv`, so a stopped run resumes where it left off.

## Use cases

- After a scan: triage 20 fresh opportunities.
- Weekly catch-up of the inbox.
- Pre-deadline sweep: every grant closing this month.

## After the run

1. `node merge-tracker.mjs --verify` (the runner does this at the end).
2. Table of results, best first.
3. Top five get a full `/music-ops gig` evaluation.
4. Under 3.5 are logged as `Skipped` without further work. 3.5 to 3.9 are listed for a quick human look.

Batch workers only classify and score. They never draft a pitch and never send.
