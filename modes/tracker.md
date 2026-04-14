# Mode: tracker -- Submission overview

Read `data/submissions.md`. Present a dashboard:

## Sections

1. **In flight** -- Drafted, Sent, Awaiting response, Follow-up due
2. **Wins** -- Confirmed, Booked, Signed, Featured, Released
3. **Passed** -- Declined (by them), Declined (by me), Expired, Ghosted
4. **By archetype** -- festival | club | label | grant | sync | press | brand counts

## Metrics

- Response rate (replies / sent) by archetype
- Conversion rate (booked or signed / sent)
- Median days to response, by archetype
- Top 3 territories by activity

## Actions

- Flag items overdue for follow-up (trigger `/music-ops followup`).
- Flag items with stale status for manual review.
- Offer to archive >180-day items to `data/archive/submissions-{YYYY}.md`.
