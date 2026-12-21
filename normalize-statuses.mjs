#!/usr/bin/env node
/**
 * normalize-statuses.mjs -- clean status and archetype cells in data/submissions.md
 *
 * Maps loose wording ("Outreach sent", "replied", "Declined") to the canonical
 * statuses in templates/states.yml, strips bold and stray dates, and fixes
 * archetype names. Anything it cannot map is reported, never guessed.
 *
 * Run: node normalize-statuses.mjs [--dry-run]
 */

import {
  readTracker, get, set, serialize, writeAtomic, parseFlags,
  normalizeStatus, normalizeArchetype, STATUSES,
} from './lib/tracker.mjs';

const flags = parseFlags(process.argv.slice(2), ['--dry-run'], 'Usage: node normalize-statuses.mjs [--dry-run]');

const t = readTracker();
if (!t) {
  console.log('No data/submissions.md yet. Nothing to normalize. (It is created on your first evaluation.)');
  process.exit(0);
}
if (t.headerIdx === -1) {
  console.error('data/submissions.md has no table header. Run: node verify-pipeline.mjs');
  process.exit(1);
}

let changed = 0;
const unknown = [];

for (const row of t.rows) {
  const num = get(t, row, 'num');

  if (t.cols.status !== undefined) {
    const raw = get(t, row, 'status');
    const canon = normalizeStatus(raw);
    if (canon && canon !== raw) {
      set(t, row, 'status', canon);
      console.log(`#${num}: status "${raw}" -> "${canon}"`);
      changed++;
    } else if (!canon && raw) {
      unknown.push(`#${num}: status "${raw}"`);
    }
  }

  if (t.cols.archetype !== undefined) {
    const raw = get(t, row, 'archetype');
    const canon = normalizeArchetype(raw);
    if (canon && canon !== raw) {
      set(t, row, 'archetype', canon);
      console.log(`#${num}: archetype "${raw}" -> "${canon}"`);
      changed++;
    } else if (!canon && raw) {
      unknown.push(`#${num}: archetype "${raw}"`);
    }
  }
}

if (unknown.length) {
  console.log(`\nCould not map ${unknown.length} value(s). Fix by hand (allowed statuses: ${STATUSES.join(', ')}):`);
  for (const u of unknown) console.log(`  ${u}`);
}

console.log(`\n${changed} cell${changed === 1 ? '' : 's'} normalized`);

if (changed > 0 && !flags['dry-run']) {
  writeAtomic(t.path, serialize(t));
  console.log('Written to data/submissions.md (backup: data/submissions.md.bak)');
} else if (flags['dry-run']) {
  console.log('(dry-run, no changes written)');
}
