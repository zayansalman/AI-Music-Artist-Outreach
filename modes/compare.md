# Mode: compare -- Side-by-side opportunity ranking

When two or more opportunities compete (same weekend, overlapping budget, related career decision), rank them.

## Input

- 2-4 opportunity URLs / texts / report numbers from `reports/`.

## Output

1. **Normalized scoring table** -- each opportunity A-F score + global.
2. **Trade-off matrix** -- what each one gains and costs (fee, reach, career leverage, travel cost, lead-time risk).
3. **Conflict resolution** -- date clashes, exclusivity clauses, audience-overlap analysis.
4. **Recommendation** -- rank 1-N with a 1-sentence rationale per rank.
5. **Counter-offer plan** -- for the top-ranked, what to negotiate up; for second-best, polite-decline template.

## Save

Write to `reports/compare-{YYYY-MM-DD}-{slug1}-vs-{slug2}.md`.
