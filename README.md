# AI Music Artist Outreach

<p align="center"><img src="docs/hero-banner.jpg" alt="Music-Ops: run your music career pipeline from Claude Code" width="720"></p>

[![Tests](https://github.com/zayansalman/AI-Music-Artist-Outreach/actions/workflows/test.yml/badge.svg)](https://github.com/zayansalman/AI-Music-Artist-Outreach/actions/workflows/test.yml) [![MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE) [![Claude Code](https://img.shields.io/badge/built%20for-Claude%20Code-d97757.svg)](https://claude.com/claude-code)

**Run your music career pipeline from Claude Code.** For independent artists who pitch labels, book gigs, apply for grants and chase press by hand.

Paste in a festival call, a label demo page or a grant. Music-Ops scores it against *your* profile, tells you whether it is worth your time, drafts the pitch, builds a one-page EPK, and tracks every submission and follow-up. **It drafts. You send.** It never emails, signs or pays for you.

It is built for electronic and club artists, but the nine opportunity types (festival, club, label, promo, press, grant, sync, brand, management) fit most independent musicians.

<p align="center"><img src="docs/demo.gif" alt="Music-Ops scoring a festival call and drafting a pitch" width="640"></p>

## Try it in two minutes (no setup, no real data)

You need [Node 20+](https://nodejs.org) and [Claude Code](https://claude.com/claude-code).

```bash
git clone https://github.com/zayansalman/AI-Music-Artist-Outreach.git
cd AI-Music-Artist-Outreach
npm install
node setup.mjs --example     # fills in the example artist, Zayan Khan
node build-epk.mjs --example --for="Sample Label"   # one-page EPK, HTML and PDF
claude                        # then type: /music-ops
```

The example is Zayan Khan, the maker of this project, using only his public artist story (bio, releases, press, his live duo with SupahFunk). The five tracker rows are **sample data** (targets are called "Sample ..."), not real bookings. Ask Claude to "show my tracker" or "who is overdue a follow-up".

It lives in its own folder, [`examples/zayan-khan/`](examples/zayan-khan/). To use Music-Ops for yourself, run `node setup.mjs` for blank templates, or copy that folder and replace every detail with your own.

## Set it up for you

```bash
node setup.mjs     # blank templates
claude             # Claude asks a few plain questions and fills them in
```

Claude asks for your stage name, city and passport, links, live format (solo, duo, band), a rough fee floor and a bio paragraph. Nothing is invented: unknown numbers stay blank. Then `node doctor.mjs` checks everything is in place.

PDFs need Chrome or Chromium (`npx playwright install chromium`, or point `MUSIC_OPS_CHROME` at a Chrome you already have).

## What you do by hand

- Fill in your profile and EPK once, and keep your numbers true.
- Read every draft, then send it yourself.
- Log the date you sent (the tracker does the follow-up maths).
- Check anything flagged as pay-to-play or a visa risk with the promoter.
- Contracts and money: Music-Ops reads and explains, it is not legal advice. Ask a lawyer or your collecting society.

## What it does

| Command | Does |
|---------|------|
| `/music-ops <url or text>` | Score it, log it, and draft a pitch if it is worth it |
| `gig` · `compare` · `deep` | Full A-G evaluation, rank several, research a label or promoter |
| `pitch` · `outreach` · `epk` | Draft the message, find the named person, build the EPK |
| `promo` · `djs` · `management` | Release campaign, DJs who play your sound, managers to approach |
| `release` · `collab` | Dated release plan, collab or remix check |
| `offer` · `contract` · `rider` · `advance` | Answer an offer, read a contract in plain English, write a rider, run booked-to-paid |
| `scan` · `pipeline` · `batch` | Look for open calls, work through an inbox, score many at once |
| `tracker` · `followup` · `patterns` | Overview, who is overdue, what replies and what goes quiet |

A **4.5+** score means pitch now, **4.0-4.4** pitch with a specific angle, **3.5-3.9** only with a reason, under 3.5 skip. It is a filter, not spray and pray.

Where entry to a country needs sponsorship, an offer that does not cover flights, hotel and the visa letter is capped at 3.0. If your profile says you perform as a duo, every live pitch is priced and written for the duo. Both rules come from your profile, not from the code.

## Your files stay yours

Your profile, EPK, tracker, reports and PDFs are never committed and never overwritten by an update. See [DATA_CONTRACT.md](DATA_CONTRACT.md). Change anything by asking Claude; personal choices go in `config/profile.yml` and `modes/_profile.md`.

## Docs

[Getting started](GETTING_STARTED.md) · [Setup](docs/SETUP.md) · [Customising](docs/CUSTOMIZATION.md) · [Scripts](docs/SCRIPTS.md) · [Architecture](docs/ARCHITECTURE.md) · [Staying in step with career-ops](docs/UPSTREAM.md) · [Contributing](CONTRIBUTING.md)

## Credit

Music-Ops started from [career-ops](https://github.com/career-ops-hq/career-ops) by Santiago Fernández de Valderrama (MIT), a Claude Code pipeline for job searches. The idea (modes, a scoring filter, a markdown tracker) is his; the music side is new. We check upstream from time to time and port fixes. MIT licence, see [LICENSE](LICENSE).
