#!/usr/bin/env node
/**
 * setup.mjs -- first-run setup for a new artist
 *
 *   node setup.mjs             copy the blank templates into place
 *   node setup.mjs --example   copy the example artist (Zayan Khan, public details, sample tracker rows) instead,
 *                              so you can try every mode before writing your own
 *
 * Never overwrites a file that already exists. Prints what it did and what is next.
 * Files created: config/profile.yml, modes/_profile.md, epk.md, article-digest.md,
 * portals.yml, plus empty data/ output/ reports/ folders.
 */

import { existsSync, copyFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { ROOT, CODE_ROOT } from './lib/tracker.mjs';

const args = process.argv.slice(2);
for (const a of args) {
  if (a !== '--example') { console.error(`Unknown argument: ${a}\nUsage: node setup.mjs [--example]`); process.exit(2); }
}
const example = args.includes('--example');
const ex = (f) => join('examples', 'zayan-khan', f);

const plan = example
  ? [
      [ex('profile.yml'), 'config/profile.yml'],
      [ex('_profile.md'), 'modes/_profile.md'],
      [ex('epk.md'), 'epk.md'],
      [ex('article-digest.md'), 'article-digest.md'],
      [ex('submissions.md'), 'data/submissions.md'],
      [ex('follow-ups.md'), 'data/follow-ups.md'],
      ['templates/portals.example.yml', 'portals.yml'],
    ]
  : [
      ['config/profile.example.yml', 'config/profile.yml'],
      ['modes/_profile.template.md', 'modes/_profile.md'],
      ['templates/epk.template.md', 'epk.md'],
      ['templates/article-digest.template.md', 'article-digest.md'],
      ['templates/portals.example.yml', 'portals.yml'],
    ];

for (const d of ['data', 'output', 'reports', 'press-kit', 'batch/tracker-additions']) mkdirSync(join(ROOT, d), { recursive: true });

let created = 0;
for (const [from, to] of plan) {
  const dest = join(ROOT, to);
  if (existsSync(dest)) { console.log(`kept     ${to} (already exists)`); continue; }
  if (!existsSync(join(CODE_ROOT, from))) { console.log(`missing  ${from} (skipped)`); continue; }
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(join(CODE_ROOT, from), dest);
  console.log(`created  ${to}`);
  created++;
}

console.log(`\n${created} file(s) created.`);
if (example) {
  console.log('You are running the example artist Zayan Khan (public details; tracker rows are sample data). Try: claude, then /music-ops tracker');
  console.log('When you are ready for real use, delete those files and run: node setup.mjs');
} else {
  console.log('Next:');
  console.log('  1. Open config/profile.yml and fill in who you are, your links and your fee floor.');
  console.log('  2. Open epk.md and write your bio. Put real press and numbers in article-digest.md.');
  console.log('  3. Run: node doctor.mjs');
  console.log('  4. Run: claude   then   /music-ops');
}
