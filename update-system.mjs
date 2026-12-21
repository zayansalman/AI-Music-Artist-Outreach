#!/usr/bin/env node
/**
 * update-system.mjs -- check for updates, and apply them safely
 *
 *   node update-system.mjs check             is a newer music-ops release out?
 *   node update-system.mjs check --upstream  is there a newer career-ops release than the one we are based on?
 *   node update-system.mjs apply             fast-forward to the latest main (refuses if you edited system files)
 *
 * Your own files are never touched: profile, bio, portals, data/, reports/, output/
 * are gitignored or listed in DATA_CONTRACT.md. `apply` only ever runs
 * `git pull --ff-only`, so it cannot overwrite or merge over your edits.
 * Nothing is sent anywhere; `check` only reads tags from the git remote.
 *
 * Exit codes: 0 ok / up to date, 1 update available (check) or refused (apply), 2 bad usage.
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { execFileSync } from 'child_process';
import { CODE_ROOT } from './lib/tracker.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const flags = new Set(rest);
const usage = 'Usage: node update-system.mjs check [--upstream] | apply';
if (!['check', 'apply'].includes(cmd) || [...flags].some((f) => f !== '--upstream' || cmd !== 'check')) {
  console.error(usage); process.exit(2);
}

const git = (...args) => execFileSync('git', args, { cwd: CODE_ROOT, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

const semver = (v) => v.split('.').map((n) => parseInt(n, 10) || 0);
const newer = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };

function latestTag(remoteOrUrl, prefix) {
  const out = git('ls-remote', '--tags', '--refs', remoteOrUrl);
  const versions = out.split('\n').map((l) => l.split('refs/tags/')[1]).filter(Boolean)
    .filter((t) => t.startsWith(prefix)).map((t) => t.slice(prefix.length)).filter((v) => /^\d+\.\d+\.\d+$/.test(v));
  return versions.sort((a, b) => (newer(a, b) ? -1 : 1))[0] ?? null;
}

try {
  if (cmd === 'check' && flags.has('--upstream')) {
    const meta = JSON.parse(readFileSync(join(CODE_ROOT, '.upstream.json'), 'utf-8'));
    const latest = latestTag(meta.url, meta.tagPrefix);
    console.log(`Based on ${meta.repo} ${meta.basedOn.version}. Latest upstream release: ${latest ?? 'unknown'}.`);
    if (latest && newer(latest, meta.basedOn.version)) {
      console.log(`A newer upstream release exists. Read its changelog and take what helps: docs/UPSTREAM.md`);
      console.log(`  https://github.com/${meta.repo}/releases/tag/${meta.tagPrefix}${latest}`);
      process.exit(1);
    }
    console.log('Nothing new upstream.'); process.exit(0);
  }

  const local = readFileSync(join(CODE_ROOT, 'VERSION'), 'utf-8').trim().split(/\s/)[0];
  if (cmd === 'check') {
    const latest = latestTag('origin', 'music-ops-v');
    if (!latest) { console.log(`You are on ${local}. No music-ops releases yet. (The v1.x tags on origin were inherited from career-ops and are ignored.)`); process.exit(0); }
    if (newer(latest, local)) { console.log(`Update available: ${local} -> ${latest}. Run: node update-system.mjs apply`); process.exit(1); }
    console.log(`Up to date (${local}).`); process.exit(0);
  }

  // apply
  if (!existsSync(join(CODE_ROOT, '.git'))) { console.error('Not a git checkout. Re-clone the repo to update.'); process.exit(1); }
  const dirty = git('status', '--porcelain', '--untracked-files=no');
  if (dirty) {
    console.error('You have uncommitted edits to tracked files. Commit or move them first so the update cannot clash:\n' + dirty);
    process.exit(1);
  }
  console.log(git('pull', '--ff-only', 'origin', 'main'));
  console.log('Updated. Run: node doctor.mjs');
} catch (e) {
  console.error(`Could not finish: ${(e.stderr || e.message).toString().trim().split('\n')[0]}`);
  process.exit(1);
}
