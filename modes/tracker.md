# Mode: tracker -- Submission overview

Read `data/submissions.md`, then run the checks:

```bash
node verify-pipeline.mjs       # format, statuses, links, duplicates
node normalize-statuses.mjs    # tidy loose wording (--dry-run first)
node dedup-tracker.mjs         # merge duplicates (--dry-run first)
```

## Present

1. **In flight:** Drafted, Ready to send, Sent, Awaiting response, Follow-up due, Follow-up sent
2. **Talking:** In conversation, Offer received, Negotiating
3. **Wins:** Booked, Signed, Released, Featured
4. **Closed:** Declined (them), Declined (me), Skipped, Expired, Ghosted
5. **By archetype and territory:** counts per bucket

## Metrics (use `node analyze-patterns.mjs --summary`)

- Reply rate and win rate by archetype and territory
- Ghost rate by archetype
- Whether the 3.5 score bar predicts results

## Actions

- Flag rows overdue for a nudge (`/music-ops followup`).
- Flag rows stuck in one status for over 60 days.
- Offer to archive rows older than 180 days to `data/archive/submissions-{YYYY}.md` (move, never delete).
- Money owed: any Booked row whose date has passed with no payment noted. Prompt the artist to chase (`/music-ops advance`).
