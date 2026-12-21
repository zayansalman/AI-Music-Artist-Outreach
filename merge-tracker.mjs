#!/usr/bin/env node
/**
 * merge-tracker.mjs -- merge batch additions into data/submissions.md
 *
 * Input: tab-separated files in batch/tracker-additions/*.tsv, one or more
 * rows per file, seven columns in this order:
 *
 *   target  archetype  territory  score  status  report  notes
 *
 * (A first line starting with "target" is treated as a header and skipped.)
 *
 * Dedup: same target + same archetype, and the report files agree (or one
 * has none). If the new score is higher the row is refreshed in place,
 * otherwise the addition is skipped. Status is never moved backwards.
 * Rows that are new go in at the top of the table, numbered after the max.
 * Processed files move to batch/tracker-additions/merged/.
 *
 * Run: node merge-tracker.mjs [--dry-run] [--verify]
 */

import { readdirSync, readFileSync, mkdirSync, renameSync, existsSync } from 'fs';
import { join } from 'path';
import { execFileSync } from 'child_process';
import {
  ROOT, CODE_ROOT, TRACKER_PATH, HEADER, readTracker, parseTracker, newTrackerText, get, set,
  serialize, writeAtomic, parseFlags, normalizeStatus, normalizeArchetype,
  normalizeTarget, parseScore, nextNumber, STATUS_RANK, STATUSES,
} from './lib/tracker.mjs';

const flags = parseFlags(process.argv.slice(2), ['--dry-run', '--verify'],
  'Usage: node merge-tracker.mjs [--dry-run] [--verify]');
const DRY = !!flags['dry-run'];

const ADDITIONS_DIR = join(ROOT, 'batch', 'tracker-additions');
const MERGED_DIR = join(ADDITIONS_DIR, 'merged');
mkdirSync(ADDITIONS_DIR, { recursive: true });

const files = readdirSync(ADDITIONS_DIR).filter((f) => f.endsWith('.tsv'))
  .sort((a, b) => (parseInt(a.replace(/\D/g, ''), 10) || 0) - (parseInt(b.replace(/\D/g, ''), 10) || 0) || a.localeCompare(b));

if (files.length === 0) {
  console.log('No pending additions to merge.');
  process.exit(0);
}

let t = readTracker();
if (!t) {
  console.log('No data/submissions.md yet. Creating it.');
  t = parseTracker(newTrackerText().split('\n'), '\n');
}
if (t.headerIdx === -1) {
  console.error('data/submissions.md has no table header. Add this line and separator, then retry:\n  ' +
    '| ' + HEADER.join(' | ') + ' |');
  process.exit(1);
}
if (['target', 'archetype', 'status'].some((k) => t.cols[k] === undefined)) {
  console.error('data/submissions.md is missing a Target, Archetype or Status column. Run: node verify-pipeline.mjs');
  process.exit(1);
}

function parseAddition(line, file) {
  const f = line.split('\t').map((s) => s.trim());
  if (f.length < 6) { console.warn(`Skipping ${file}: expected 7 tab-separated columns, got ${f.length}`); return null; }
  const [target, archetypeRaw, territory, score, statusRaw, report, notes = ''] = f;
  if (!target) { console.warn(`Skipping ${file}: empty target`); return null; }
  const archetype = normalizeArchetype(archetypeRaw);
  if (!archetype) { console.warn(`Skipping ${file}: unknown archetype "${archetypeRaw}"`); return null; }
  const status = normalizeStatus(statusRaw);
  if (!status) {
    console.warn(`Skipping ${file}: unknown status "${statusRaw}". Use one of: ${STATUSES.join(', ')}`);
    return null;
  }
  return { target, archetype, territory, score, status, report, notes };
}

const sameReport = (a, b) => !a || !b || a === b;
let added = 0, updated = 0, skipped = 0;
const newRows = [];
const day = new Date().toISOString().slice(0, 10);
let counter = nextNumber(t);

for (const file of files) {
  const text = readFileSync(join(ADDITIONS_DIR, file), 'utf-8').replace(/\r/g, '');
  const lines = text.split('\n').filter((l) => l.trim() && !/^target\t/i.test(l));
  for (const line of lines) {
    const add = parseAddition(line, file);
    if (!add) { skipped++; continue; }

    const key = normalizeTarget(add.target);
    const dup = [...t.rows, ...newRows].find((r) =>
      normalizeTarget(get(t, r, 'target')) === key &&
      normalizeArchetype(get(t, r, 'archetype')) === add.archetype &&
      sameReport(get(t, r, 'report'), add.report));

    if (dup) {
      const oldScore = parseScore(get(t, dup, 'score')) ?? 0;
      const newScore = parseScore(add.score) ?? 0;
      if (newScore > oldScore) {
        set(t, dup, 'score', add.score);
        if (add.report) set(t, dup, 'report', add.report);
        const oldStatus = normalizeStatus(get(t, dup, 'status'));
        if ((STATUS_RANK[add.status] ?? 0) > (STATUS_RANK[oldStatus] ?? 0)) set(t, dup, 'status', add.status);
        set(t, dup, 'notes', [get(t, dup, 'notes'), `Re-scored ${day} (${oldScore} to ${newScore}). ${add.notes}`.trim()].filter(Boolean).join('; '));
        console.log(`Update #${get(t, dup, 'num')} ${add.target} (${oldScore} -> ${newScore})`);
        updated++;
      } else {
        console.log(`Skip ${add.target} (existing #${get(t, dup, 'num')} scores ${oldScore}, new ${newScore})`);
        skipped++;
      }
      continue;
    }

    const cells = t.headers.map(() => '');
    const row = { lineIdx: -1, cells };
    const values = { num: counter++, date: day, archetype: add.archetype, target: add.target,
      territory: add.territory, score: add.score, status: add.status, sent: '', report: add.report, notes: add.notes };
    for (const [k, v] of Object.entries(values)) set(t, row, k, v);
    newRows.push(row);
    added++;
    console.log(`Add #${values.num}: ${add.target} (${add.archetype}, ${add.score})`);
  }
}

console.log(`\nSummary: +${added} added, ${updated} updated, ${skipped} skipped`);

if (DRY) {
  console.log('(dry-run, no changes written)');
} else {
  // New rows go in right after the separator line, newest first.
  const out = serialize(t).split(t.eol);
  const lineFor = (r) => '| ' + r.cells.join(' | ') + ' |';
  out.splice(t.sepIdx + 1, 0, ...newRows.slice().reverse().map(lineFor));
  writeAtomic(TRACKER_PATH, out.join(t.eol).replace(/\s*$/, '') + t.eol);

  mkdirSync(MERGED_DIR, { recursive: true });
  for (const f of files) renameSync(join(ADDITIONS_DIR, f), join(MERGED_DIR, f));
  console.log(`Moved ${files.length} file(s) to batch/tracker-additions/merged/`);
}

if (flags.verify && !DRY) {
  console.log('\n--- Verifying ---');
  try { execFileSync('node', [join(CODE_ROOT, 'verify-pipeline.mjs')], { stdio: 'inherit' }); }
  catch { process.exit(1); }
}
