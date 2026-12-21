#!/usr/bin/env node
/**
 * sync-check.mjs -- is your setup consistent?
 *
 * Checks:
 *   1. epk.md exists and is not a stub
 *   2. config/profile.yml parses and has the fields the modes rely on
 *   3. profile.yml is not still the blank template or the example artist
 *   4. no hardcoded numbers in the shared prompts (they must come from profile.yml)
 *   5. article-digest.md is not stale
 *
 * Exit 1 on errors, 0 otherwise (warnings are advice).
 */

import { readFileSync, existsSync, statSync } from 'fs';
import { join } from 'path';
import yaml from 'js-yaml';
import { ROOT } from './lib/tracker.mjs';

const warnings = [];
const errors = [];

// 1. epk.md
const epkPath = join(ROOT, 'epk.md');
if (!existsSync(epkPath)) {
  errors.push('epk.md not found. Run: node setup.mjs   (or copy examples/zayan-khan/epk.md and rewrite it)');
} else if (readFileSync(epkPath, 'utf-8').trim().length < 200) {
  warnings.push('epk.md looks like a stub. Add your bio, one-liner and sonic DNA.');
}

// 2 + 3. profile.yml
const profilePath = join(ROOT, 'config', 'profile.yml');
if (!existsSync(profilePath)) {
  errors.push('config/profile.yml not found. Run: node setup.mjs');
} else {
  try {
    const p = yaml.load(readFileSync(profilePath, 'utf-8')) ?? {};
    for (const field of ['stage_name', 'booking_email', 'base_city', 'base_country']) {
      if (!p.artist?.[field]) errors.push(`config/profile.yml: artist.${field} is empty`);
    }
    if (!p.links || Object.values(p.links).every((v) => !v)) warnings.push('config/profile.yml: no links filled in. Pitches need at least one listening link.');
    if (!p.metrics) warnings.push('config/profile.yml: no metrics block. EPKs and pitches will have no numbers to quote.');
    const name = String(p.artist?.stage_name ?? '');
    if (/^your /i.test(name)) warnings.push('config/profile.yml still has the template placeholder name.');
    if (/^#\s*EXAMPLE/m.test(readFileSync(profilePath, 'utf-8'))) warnings.push('config/profile.yml is still the example profile. Fine for a trial run; replace it with your own details before pitching anyone.');
  } catch (e) {
    errors.push(`config/profile.yml is not valid YAML: ${e.reason ?? e.message}${e.mark ? ` (line ${e.mark.line + 1})` : ''}`);
  }
}

// 4. hardcoded metrics in shared prompts
const metricPattern = /\b\d{2,4}[Kk]?\+?\s*(plays|streams|listeners|followers|years|shows|gigs)\b/gi;
for (const rel of ['modes/_shared.md', 'batch/batch-prompt.md']) {
  const path = join(ROOT, rel);
  if (!existsSync(path)) continue;
  readFileSync(path, 'utf-8').split(/\r?\n/).forEach((line, i) => {
    if (/NEVER hardcode|^#|^<!--/.test(line)) return;
    const m = line.match(metricPattern);
    if (m) warnings.push(`${rel}:${i + 1} possible hardcoded number "${m[0]}". Numbers belong in config/profile.yml.`);
  });
}

// 5. digest freshness
const digest = join(ROOT, 'article-digest.md');
if (existsSync(digest)) {
  const days = (Date.now() - statSync(digest).mtimeMs) / 86400000;
  if (days > 90) warnings.push(`article-digest.md is ${Math.round(days)} days old. Add new press and numbers.`);
}

console.log('\n=== music-ops sync check ===\n');
if (!errors.length && !warnings.length) console.log('All checks passed.');
errors.forEach((e) => console.log(`  ERROR: ${e}`));
warnings.forEach((w) => console.log(`  WARN:  ${w}`));
console.log('');
process.exit(errors.length ? 1 : 0);
