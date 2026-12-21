# Getting started

1. **Install:** Node 20+, Claude Code, then `npm install`.
2. **Try the example:** `node setup.mjs --example`, then `claude` and type `/music-ops`.
3. **Make it yours:** `node setup.mjs` (blank), `claude`, answer Claude's questions. It fills `config/profile.yml`, `epk.md` and `modes/_profile.md`.
4. **Check:** `node doctor.mjs` and `node sync-check.mjs`.
5. **First real opportunity:** paste a URL or the call text after `/music-ops`.

## A normal week

- Monday: `/music-ops scan` for new open calls, then `/music-ops pipeline` to score the inbox.
- Pitch only what scores 4.0 or more. Read the draft, edit, send it yourself, tell Claude the date.
- Friday: `/music-ops followup` lists who is overdue a nudge. `/music-ops tracker` shows the whole picture.
- Offer lands: `/music-ops offer`, then `contract` and `rider`. Booked: `/music-ops advance`.

## If something looks wrong

- `node doctor.mjs` says what is missing.
- `node verify-pipeline.mjs` checks the tracker is tidy; `node normalize-statuses.mjs` and `node dedup-tracker.mjs` fix the usual mess.
- Ask Claude. It knows the files.
