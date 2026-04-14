# Customization

Everything in `modes/_profile.md`, `config/profile.yml`, `epk.md`, `article-digest.md`, and `portals.yml` is yours. Everything else is auto-updatable system.

## Common changes

- **Add labels** -> `portals.yml` under `label_demo_pages:`; also `modes/_profile.md` priority list.
- **Add festivals** -> `portals.yml` under `festivals:` + `festival_feeds:` if you want RA scanning for a new city.
- **Change fee targets** -> `config/profile.yml` under `fee_targets:`.
- **Change territory policy** -> `modes/_profile.md` location section + `config/profile.yml` `travel_requirements:`.
- **Add a new archetype** -> extend `modes/_shared.md` archetype table + `modes/_profile.md` adaptive framing table.
- **Rewrite pitch voice** -> `modes/_profile.md` negotiation scripts + `modes/pitch.md` rules (if you want the voice rule to be system-wide).

## Asking Claude to change things

Open Claude Code in the repo and just describe the change:

> "I just got a residency offer in Colombo. Score it from my inbox, and add Sri Lanka as a preferred territory."

> "Update my 80-word bio to mention my NTS mix from last month."

> "Add three new labels: Whities, Rhythm Section, and Shelter."

Claude knows the data contract and will write to the user layer only.
