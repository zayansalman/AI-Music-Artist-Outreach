# Mode: followup -- Who is overdue a nudge?

Run the cadence script first. It does the date maths:

```bash
node followup-cadence.mjs --summary          # readable list
node followup-cadence.mjs --overdue-only     # JSON of what needs action
```

It reads `data/submissions.md` (Status and the `Sent` date) and `data/follow-ups.md` (nudges already sent).

## Cadence (days after the Sent date: first nudge, second nudge, close)

| Archetype | First | Second | Close |
|-----------|-------|--------|-------|
| Festival | 10 | 25 | 45 |
| Club / Residency | 7 | 21 | 45 |
| Label Release | 21 | 45 | 90 |
| Promo / Streams, Press / Interview | 7 | 14 | 30 |
| Sync / Licensing, Management | 14 | 30 | 60 |
| Brand / Commercial | 7 | 14 | 30 |
| Grant | wait for the decision date | | |

The numbers live in `followup-cadence.mjs`. If the artist wants different ones, change them there and in this table together.

## For each overdue row

1. Draft a short follow-up in the artist's voice (`modes/_profile.md`): one line of context, one new thing (a new release, a date, a link), one easy question. No guilt, no "just checking in".
2. Offer: send now (artist sends), wait a week, or mark Ghosted.
3. When the artist says they sent it, add a row to `data/follow-ups.md` (`| # | Row | Date | Target | Channel | Note |`) and set Status to `Follow-up sent`.
4. Past the close day: suggest `Ghosted`, or one last line if the target is worth it. Set the status the artist picks.

## Rules

- Never send for the artist.
- A row with no `Sent` date cannot be timed. Ask for the date.
- After editing, run `node verify-pipeline.mjs`.
