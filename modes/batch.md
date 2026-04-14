# Mode: batch -- Parallel evaluation with sub-agents

When processing 5+ opportunities, spawn parallel workers.

## Orchestration

`batch/batch-runner.sh` orchestrates. Each worker runs `batch/batch-prompt.md` on a single URL and returns a minimal structured output: archetype, score, decision, legitimacy, one-line rationale.

## Use cases

- Post-`scan` triage: run batch on 20+ freshly scanned opportunities.
- Weekly catch-up: process accumulated inbox.
- Pre-deadline sweep: all grants closing this month.

## Output

- Merged table with rankings.
- Top 5 -> queued for full `/music-ops gig` deep eval.
- Below 3.5 -> silently skipped (logged).
- 3.5-3.9 -> flagged for manual review.
