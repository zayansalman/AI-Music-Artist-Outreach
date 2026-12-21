# Mode: rider -- Technical and hospitality rider

Builds the rider a promoter's production team actually reads: short, specific and honest about what is needed versus nice to have.

## Ask (one message, skip what is already known)

1. **Format:** DJ set, hybrid live set, full live act. Who is on stage (read `live_performance` in `config/profile.yml`).
2. **Gear:** what the artist brings and what the venue must supply. Ask for the exact model names and channel counts.
3. **Set length** and any minimum soundcheck.
4. **Venue type:** club, festival stage, theatre. (Club riders differ from festival ones.)
5. **Hospitality needs:** dietary needs, drinks, green room, accommodation standard, ground transport.

## Output: `output/rider-{YYYY-MM-DD}.md` (then PDF via `node build-epk.mjs` styles if asked)

Page 1, **Technical** (one page, numbered):
- Stage plan in text: positions, power needs, table size
- Inputs and outputs: stereo pairs, DI boxes, mixer or DJ mixer model, monitor mixes
- Players: model and quantity (for example a pair of CDJ-3000 and a DJM-A9, or equivalents), plus a note that equivalents need approval
- What the artist brings
- Soundcheck length and when
- Lighting and visuals: any request, or "no special requests"
- Contact for the production manager

Page 2, **Hospitality and travel**:
- Dressing room needs
- Food and drink, with dietary notes
- Hotel: nights, single rooms, quiet, close to the venue
- Ground transport
- Per-diem or buyout
- Visa and invitation letter requirements (from `travel` in `config/profile.yml`)

## Rules

- Short wins. A rider no one reads protects no one.
- Separate **must** from **nice to have**.
- No brand-name demands that are really status. Equivalents are fine unless the gear truly needs a specific item.
- No personal details beyond a booking contact that the artist already publishes.
- If the artist travels internationally, remember what is checked baggage and what is a carry-on.
- Check against the contract (`/music-ops contract`): technical and hospitality terms must be written into it.
