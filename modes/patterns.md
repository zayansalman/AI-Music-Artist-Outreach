# Mode: patterns -- What is working, what goes quiet

Run the script first; it does the counting and refuses to guess on thin data:

```bash
node analyze-patterns.mjs --summary
```

It groups everything that was actually sent by archetype and territory (reply rate, win rate, ghost rate) and checks whether the 3.5 score bar predicts results. Under 5 sent rows it says so. Use `--min-threshold=3` to see early signals with a warning that they are early.

## Then go further, by reading the reports and notes

1. **By pitch angle:** which openings got replies?
2. **By fee ask:** do mid-tier clubs say yes more than top-tier?
3. **By lead time:** do pitches made 3 months out beat 6 weeks out?
4. **By attached asset:** a mix, a track or only a link?
5. **By sender day and time** if the Notes carry it.

## Output

- Two or three surprising findings, with the counts behind each and how thin the data is.
- One change to `modes/_profile.md` (angle, voice) or the pitch template.
- One change to `portals.yml`: drop or add a source.
- Never recommend more volume as the fix. Music-ops is a filter, not spray and pray.
