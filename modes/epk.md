# Mode: epk -- Generate one-sheet EPK (PDF)

Generate a tailored one-page EPK (artist press kit) for a specific opportunity.

## Inputs

- `epk.md` -- master EPK in markdown
- `config/profile.yml` -- canonical metrics, links, headshot path
- `article-digest.md` -- press quotes, proof points
- Target archetype + territory (pick the right emphasis)

## Template

`templates/epk-template.html` -- one-sheet, A4, matching Zayan's brand palette:
- Background: `#0a0a0a` (dark)
- Accent: `#C9FF3B` (neon lime)
- Headings: Space Grotesk 700
- Body: DM Sans 400
- Layout: hero image left, bio + metrics right; discography footer; contact + links bottom

## Sections (adapt per archetype)

1. **Hero strip** -- name + tagline + 1-line positioning.
2. **Bio** -- 80 words (short) or 150 words (long). Tailored to archetype:
   - Festival: emphasise live energy, prior stages.
   - Label: emphasise sonic identity + catalogue.
   - Grant: emphasise cultural-bridge narrative.
   - Press: emphasise story + hook.
3. **Metrics strip** -- total plays, monthly listeners, followers, standout numbers.
4. **Press quotes** -- 2-3 short pull quotes.
5. **Selected credits** -- 4-6 past festivals / labels / radio / press.
6. **Links** -- Spotify, Bandcamp, SoundCloud, Instagram, website.
7. **Contact** -- booking email + management (if any) + territory coverage.

## Generation

```bash
node generate-pdf.mjs --template epk --target {archetype}-{territory} --out output/epk-{YYYY-MM-DD}-{archetype}.pdf
```

Save both the HTML (for web sharing) and PDF (for email attachment).

## Rules

- One page. Always.
- All metrics must exist in `profile.yml` / `article-digest.md`. NEVER invent.
- If a press quote is quoted, include source + date.
- Keep filesize under 3MB (compress hero image).
