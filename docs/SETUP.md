# Music-Ops Setup

## 1. Prerequisites

- Node 18+
- Claude Code CLI (`npm install -g @anthropic-ai/claude-code`)
- A GitHub account (optional, for syncing your private tracker elsewhere)

## 2. Install

```bash
git clone https://github.com/zayank/music-ops.git
cd music-ops
npm install
npx playwright install chromium   # for EPK PDF generation
```

## 3. Configure

```bash
cp config/profile.example.yml config/profile.yml
cp templates/portals.example.yml portals.yml
cp modes/_profile.template.md modes/_profile.md
```

Open each and fill in your specifics. Most of them are already seeded for Zayan's profile; replace with yours if you're forking.

## 4. Seed your EPK

Edit `epk.md` -- this is your master markdown press-kit. Keep it current; every pitch reads from it.

Optional: fill `article-digest.md` with press quotes, standout shows, and release metrics.

## 5. Drop your assets

- `assets/hero.jpg` -- your main press shot (1:1, 1500x1500+ recommended)
- `assets/press-shots/` -- multiple press shots for variety
- `assets/logo.svg` -- your logo

## 6. Run Claude Code

```bash
cd music-ops
claude
```

Then ask it anything:

```
/music-ops scan
/music-ops https://magneticfields.in/apply
/music-ops pitch Naya Beat
/music-ops deep "Resident Advisor Bangkok scene"
/music-ops tracker
```

## 7. Optional: schedule the scanner

```bash
# crontab -e
0 8 * * * cd ~/music-ops && node scan.mjs >> logs/scan.log 2>&1
```

Weekly-batch-evaluate whatever's new:

```bash
0 9 * * 1 cd ~/music-ops && bash batch/batch-runner.sh 5
```
