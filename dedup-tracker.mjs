#!/usr/bin/env node
/**
 * dedup-tracker.mjs -- remove duplicate rows from data/submissions.md
 *
 * Two rows are the same opportunity when the target (normalized) and the
 * archetype match AND their report files agree (or one has none). The row
 * with the highest score is kept; if a removed row was further along
 * (e.g. Booked vs Evaluated) its status is promoted onto the kept row, and
 * the removed row's notes are merged in.
 *
 * Two rows with different report files are kept apart on purpose: a festival
 * can legitimately appear twice (2026 and 2027 editions).
 *
 * Run: node dedup-tracker.mjs [--dry-run]
 */

import {
  readTracker, get, set, serialize, writeAtomic, parseFlags,
  normalizeTarget, normalizeArchetype, parseScore, STATUS_RANK, normalizeStatus,
} from './lib/tracker.mjs';

const flags = parseFlags(process.argv.slice(2), ['--dry-run'], 'Usage: node dedup-tracker.mjs [--dry-run]');

const t = readTracker();
if (!t || t.headerIdx === -1) {
  console.log('No submissions tracker found. Nothing to dedup.');
  process.exit(0);
}

const rank = (row) => STATUS_RANK[normalizeStatus(get(t, row, 'status')) ?? ''] ?? 0;
const score = (row) => parseScore(get(t, row, 'score')) ?? 0;

const groups = new Map();
for (const row of t.rows) {
  const target = normalizeTarget(get(t, row, 'target'));
  if (!target) continue;
  const arch = normalizeArchetype(get(t, row, 'archetype')) ?? get(t, row, 'archetype');
  const key = `${target}||${arch}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(row);
}

const sameReport = (a, b) => {
  const ra = get(t, a, 'report'), rb = get(t, b, 'report');
  return !ra || !rb || ra === rb;
};

let removed = 0;
for (const members of groups.values()) {
  if (members.length < 2) continue;
  const used = new Set();
  for (let i = 0; i < members.length; i++) {
    if (used.has(i)) continue;
    const cluster = [members[i]];
    for (let j = i + 1; j < members.length; j++) {
      if (!used.has(j) && cluster.every((c) => sameReport(c, members[j]))) {
        cluster.push(members[j]); used.add(j);
      }
    }
    used.add(i);
    if (cluster.length < 2) continue;

    cluster.sort((a, b) => score(b) - score(a) || rank(b) - rank(a));
    const keeper = cluster[0];
    for (const dup of cluster.slice(1)) {
      if (rank(dup) > rank(keeper)) {
        const status = normalizeStatus(get(t, dup, 'status'));
        set(t, keeper, 'status', status);
        if (!get(t, keeper, 'sent') && get(t, dup, 'sent')) set(t, keeper, 'sent', get(t, dup, 'sent'));
        console.log(`#${get(t, keeper, 'num')}: status promoted to "${status}" (from #${get(t, dup, 'num')})`);
      }
      const dupNotes = get(t, dup, 'notes');
      if (dupNotes && !get(t, keeper, 'notes').includes(dupNotes)) {
        set(t, keeper, 'notes', [get(t, keeper, 'notes'), dupNotes].filter(Boolean).join('; '));
      }
      if (!get(t, keeper, 'report') && get(t, dup, 'report')) set(t, keeper, 'report', get(t, dup, 'report'));
      dup.deleted = true;
      removed++;
      console.log(`Remove #${get(t, dup, 'num')} (${get(t, dup, 'target')}, ${get(t, dup, 'score')}) -> kept #${get(t, keeper, 'num')}`);
    }
  }
}

console.log(`\n${removed} duplicate${removed === 1 ? '' : 's'} ${flags['dry-run'] ? 'found' : 'removed'}`);
if (removed > 0 && !flags['dry-run']) {
  writeAtomic(t.path, serialize(t));
  console.log('Written to data/submissions.md (backup: data/submissions.md.bak)');
} else if (flags['dry-run']) {
  console.log('(dry-run, no changes written)');
}
