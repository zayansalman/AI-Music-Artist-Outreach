#!/usr/bin/env node
/**
 * verify-pipeline.mjs -- health check for data/submissions.md
 *
 * Checks: header and columns, statuses, archetypes, scores, dates, report
 * links, duplicates, Sent-without-date, pending additions, orphan reports.
 * Every error and warning prints a one-line fix hint.
 *
 * Exit code 0 when there are no errors (warnings are fine), 1 otherwise.
 *
 * Run: node verify-pipeline.mjs
 */

import { existsSync, readdirSync } from 'fs';
import { join, resolve, sep } from 'path';
import {
  ROOT, REPORTS_DIR, HEADER, readTracker, get, parseFlags,
  normalizeStatus, normalizeArchetype, normalizeTarget, parseScore, isIsoDate,
  WAITING_STATUSES, WIN_STATUSES,
} from './lib/tracker.mjs';

parseFlags(process.argv.slice(2), [], 'Usage: node verify-pipeline.mjs');

let errors = 0, warnings = 0;
const error = (msg, fix) => { console.log(`ERROR  ${msg}`); if (fix) console.log(`       fix: ${fix}`); errors++; };
const warn = (msg, fix) => { console.log(`WARN   ${msg}`); if (fix) console.log(`       fix: ${fix}`); warnings++; };
const ok = (msg) => console.log(`ok     ${msg}`);

const t = readTracker();
if (!t) {
  console.log('\nNo data/submissions.md yet. That is normal on a fresh setup.');
  console.log('It is created the first time you evaluate an opportunity.\n');
  process.exit(0);
}
if (t.headerIdx === -1) {
  error('data/submissions.md has no table header', `add: | ${HEADER.join(' | ')} |`);
  process.exit(1);
}

console.log(`\nChecking ${t.rows.length} row(s) in data/submissions.md\n`);

const missingCols = ['num', 'archetype', 'target', 'score', 'status'].filter((k) => t.cols[k] === undefined);
if (missingCols.length) {
  error(`Missing column(s): ${missingCols.join(', ')}`, `use the header: | ${HEADER.join(' | ')} |`);
  process.exit(1);
}

const label = (r) => `#${get(t, r, 'num') || '?'}`;

// 1. Column count
const badRows = t.rows.filter((r) => r.cells.length > t.headers.length);
badRows.forEach((r) => error(`${label(r)}: ${r.cells.length} cells, header has ${t.headers.length}`, 'escape any | inside a cell as \\|'));
if (!badRows.length) ok('All rows have the right number of cells');

// 2. Numbers unique
const seenNums = new Map();
for (const r of t.rows) {
  const n = get(t, r, 'num');
  if (!/^\d+$/.test(n)) error(`Row has no number: "${n}"`, 'number rows 1, 2, 3 ...');
  if (seenNums.has(n)) error(`${label(r)}: number used twice`, 'renumber one of the rows');
  seenNums.set(n, r);
}
ok('Row numbers checked');

// 3. Statuses, archetypes
let bad = 0;
for (const r of t.rows) {
  const st = get(t, r, 'status');
  if (!normalizeStatus(st)) { error(`${label(r)}: unknown status "${st}"`, 'run: node normalize-statuses.mjs'); bad++; }
  else if (/\*\*|\d{4}-\d{2}-\d{2}/.test(st)) { error(`${label(r)}: status has bold or a date: "${st}"`, 'run: node normalize-statuses.mjs'); bad++; }
  const ar = get(t, r, 'archetype');
  if (!normalizeArchetype(ar)) { error(`${label(r)}: unknown archetype "${ar}"`, 'run: node normalize-statuses.mjs'); bad++; }
}
if (!bad) ok('Statuses and archetypes are canonical');

// 4. Scores
bad = 0;
for (const r of t.rows) {
  const s = get(t, r, 'score').replace(/\*\*/g, '').trim();
  if (s === '' || s.toUpperCase() === 'N/A') continue;
  const v = parseScore(s);
  if (v === null || v < 0 || v > 5 || !/^\d+(\.\d+)?(\/5)?$/.test(s)) {
    error(`${label(r)}: score "${s}" is not between 0 and 5`, 'write it like 4.2 or 4.2/5'); bad++;
  }
}
if (!bad) ok('Scores valid');

// 5. Dates
bad = 0;
for (const key of ['date', 'sent']) {
  if (t.cols[key] === undefined) continue;
  for (const r of t.rows) {
    const d = get(t, r, key);
    if (d && !isIsoDate(d)) { warn(`${label(r)}: ${key} "${d}" is not YYYY-MM-DD`, 'use 2026-03-14 style dates'); bad++; }
  }
}
if (t.cols.sent !== undefined) {
  for (const r of t.rows) {
    const st = normalizeStatus(get(t, r, 'status'));
    if (WAITING_STATUSES.has(st) && !get(t, r, 'sent')) {
      warn(`${label(r)}: status is ${st} but there is no Sent date, so follow-ups cannot be timed`, 'fill the Sent column');
      bad++;
    }
  }
}
if (!bad) ok('Dates look right');

// 6. Report links (must stay inside reports/)
bad = 0;
const linked = new Set();
for (const r of t.rows) {
  const m = get(t, r, 'report').match(/\]\(([^)]+)\)/);
  if (!m) continue;
  const full = resolve(ROOT, m[1]);
  if (!full.startsWith(REPORTS_DIR + sep)) { error(`${label(r)}: report link leaves reports/: ${m[1]}`, 'point it at reports/'); bad++; continue; }
  linked.add(full);
  if (!existsSync(full)) { error(`${label(r)}: report not found: ${m[1]}`, 'restore the file or clear the link'); bad++; }
}
if (!bad) ok('Report links valid');

// 7. Duplicates (same target + archetype + same or missing report)
const groups = new Map();
for (const r of t.rows) {
  const k = `${normalizeTarget(get(t, r, 'target'))}||${normalizeArchetype(get(t, r, 'archetype'))}`;
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(r);
}
let dupes = 0;
for (const g of groups.values()) {
  if (g.length < 2) continue;
  const reports = g.map((r) => get(t, r, 'report')).filter(Boolean);
  if (new Set(reports).size === reports.length && reports.length === g.length) continue; // different reports = different editions
  warn(`Possible duplicate: ${g.map(label).join(', ')} (${get(t, g[0], 'target')})`, 'run: node dedup-tracker.mjs --dry-run');
  dupes++;
}
if (!dupes) ok('No duplicates');

// 8. Wins without a report is fine; wins with score under 3.5 get a nudge
for (const r of t.rows) {
  const st = normalizeStatus(get(t, r, 'status'));
  const sc = parseScore(get(t, r, 'score'));
  if (WIN_STATUSES.has(st) && sc !== null && sc < 3.5) {
    warn(`${label(r)}: ${st} on a ${sc} score. Good result below your own bar, note why`, 'add a line to Notes so patterns learns from it');
  }
}

// 9. Pending additions
const addDir = join(ROOT, 'batch', 'tracker-additions');
const pending = existsSync(addDir) ? readdirSync(addDir).filter((f) => f.endsWith('.tsv')) : [];
if (pending.length) warn(`${pending.length} pending file(s) in batch/tracker-additions/`, 'run: node merge-tracker.mjs');
else ok('No pending additions');

// 10. Orphan reports
if (existsSync(REPORTS_DIR)) {
  const orphans = readdirSync(REPORTS_DIR).filter((f) => f.endsWith('.md') && !linked.has(join(REPORTS_DIR, f)));
  if (orphans.length) warn(`${orphans.length} report(s) not linked from the tracker: ${orphans.slice(0, 3).join(', ')}${orphans.length > 3 ? ', ...' : ''}`,
    'add the link in the Report column, or delete the report');
  else ok('No orphan reports');
}

console.log('\n' + '='.repeat(50));
console.log(`Pipeline health: ${errors} error(s), ${warnings} warning(s)`);
console.log(errors === 0 ? (warnings === 0 ? 'Clean.' : 'OK with warnings.') : 'Fix the errors before going on.');
process.exit(errors > 0 ? 1 : 0);
