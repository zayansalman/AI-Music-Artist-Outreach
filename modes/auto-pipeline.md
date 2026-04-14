# Mode: auto-pipeline -- Full pipeline from URL / text

Triggered when the artist pastes an opportunity with no sub-command.

## Steps

1. **Ingest** -- fetch URL (WebFetch) or parse pasted text. Extract org / archetype / territory / date / deadline / fee / contact person.
2. **Evaluate** -- run `modes/gig.md` (A-G). Save report to `reports/`.
3. **Generate EPK** -- if global score >= 4.0, run `modes/epk.md` tailored to the archetype + territory.
4. **Draft pitch** -- if global score >= 4.0, run `modes/pitch.md` with the archetype-specific template.
5. **Tracker** -- append row to `data/submissions.md` with status `Ready to send`.
6. **Summary** -- short chat output:
   - Global score + decision
   - Archetype + territory
   - One-sentence why
   - File links: report, EPK, pitch
   - Next action: "send" / "negotiate first" / "skip"

## Rules

- Never auto-send. Drafts only.
- If score < 4.0, skip EPK and pitch generation; just save the report.
- If legitimacy = Suspicious, always include the red flags in the summary.
