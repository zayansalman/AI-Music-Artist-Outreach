# Mode: epk -- One-page EPK (HTML and PDF)

Build a one-page press kit from the artist's own files, tailored to one target.

## Inputs (all read, none invented)

- `epk.md`: bio, sonic DNA, credits, press quotes
- `config/profile.yml`: numbers, links, contact, brand colours, hero image
- `article-digest.md`: proof points with sources

## Build

```bash
node build-epk.mjs --for="Target Name"          # HTML + PDF in output/
node build-epk.mjs --bio=long --for="A&R Name"  # long bio, for label or press
node build-epk.mjs --html-only                  # no browser needed
node build-epk.mjs --example                    # the fictional artist, to see the layout
```

Needs Playwright's chromium (`npx playwright install chromium`) or `MUSIC_OPS_CHROME` pointing at any Chrome binary. Output goes to `output/` and is never committed.

## Tailor before building

The script uses `epk.md` as written. For a tailored EPK, first suggest edits to the artist's `epk.md` sections for this archetype and let them apply them (or build from a copy with `--epk=path`):

- Festival: live energy, prior stages, set length
- Label: sonic identity, catalogue, release plan
- Grant: project fit and public benefit
- Press: story and hook
- Sync: instrumentals, moods, clean masters

## Rules

- One page. The build fails if it spills over: shorten the bio or credits.
- Every number must exist in `config/profile.yml` or `article-digest.md`. Never invent.
- A press quote needs outlet and year.
- Keep the file under 3 MB (compress the hero image).
- Check the PDF visually before it goes anywhere.
