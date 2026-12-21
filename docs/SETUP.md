# Setup

## You need

- Node 20 or newer
- [Claude Code](https://claude.com/claude-code)
- Chrome or Chromium for PDFs (optional until you build an EPK): `npx playwright install chromium`, or set `MUSIC_OPS_CHROME` to an existing Chrome binary

## Install

```bash
git clone https://github.com/zayansalman/claude-code-music-career.git
cd claude-code-music-career
npm install
```

## First run

```bash
node setup.mjs --example   # try the fictional artist Aria Vale
node setup.mjs             # or: blank templates for you
node doctor.mjs            # what is missing
node sync-check.mjs        # is your profile consistent
```

`setup.mjs` never overwrites a file you already have. It creates `config/profile.yml`, `modes/_profile.md`, `epk.md`, `article-digest.md`, `portals.yml` and the `data/` folder.

Then open `claude` in the folder. If anything is blank, Claude asks for it in plain language.

## Try it somewhere else

Set `MUSIC_OPS_ROOT` to any folder to keep your data there instead of in the repo, for example `MUSIC_OPS_ROOT=$(mktemp -d) node setup.mjs --example`.

## Updating

`node update-system.mjs check` looks for a new Music-Ops release. `node update-system.mjs apply` fast-forwards only and refuses if you have changed tracked files. Your own files are never touched.
