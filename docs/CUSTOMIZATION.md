# Customising

Your files: `config/profile.yml`, `modes/_profile.md`, `epk.md`, `article-digest.md`, `portals.yml`, and everything in `data/`, `reports/`, `output/`. Everything else is the system and can be updated.

| To change | Edit |
|-----------|------|
| Fee floor, territories, live format, visa regions | `config/profile.yml` (`fee_targets`, `live_performance`, `travel`) |
| Target labels, pitch voice, negotiation lines | `modes/_profile.md` |
| Bio, credits, links | `epk.md`, then `node build-epk.mjs` |
| Proof points (streams, plays, press) | `article-digest.md` |
| Where to scan | `portals.yml` |

Never put one artist's facts in `modes/_shared.md` or another mode. Modes read the profile.

Just ask Claude: "raise my EU festival floor to 2,500", "add Whities to my target labels", "I got an NTS mix, add it to my credits". It knows to write to your files only. After big changes run `node sync-check.mjs`.
