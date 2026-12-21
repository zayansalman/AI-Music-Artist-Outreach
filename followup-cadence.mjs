#!/usr/bin/env node
/**
 * followup-cadence.mjs -- who is overdue a nudge?
 *
 * Reads data/submissions.md (Sent date + Status) and data/follow-ups.md
 * (nudges already sent) and works out, per row, whether the first or second
 * follow-up is due, or whether it is time to call it Ghosted.
 *
 * Cadence (days after the Sent date) matches modes/followup.md:
 *   Festival 10/25/45   Club 7/21/45   Label 21/45/90   Press + Promo 7/14/30
 *   Sync 14/30/60       Brand 7/14/30   Management 14/30/60
 *   Grant: no nudges, you wait for the decision date.
 *
 * Follow-up log format (data/follow-ups.md), one row per nudge sent:
 *   | # | Row | Date | Target | Channel | Note |
 *
 * Run: node followup-cadence.mjs              JSON to stdout
 *      node followup-cadence.mjs --summary    readable list
 *      node followup-cadence.mjs --overdue-only
 *      node followup-cadence.mjs --today=2026-03-01    (for testing)
 */

import { existsSync, readFileSync } from 'fs';
import {
  FOLLOWUPS_PATH, readTracker, get, parseFlags, normalizeStatus, normalizeArchetype,
  isIsoDate, WAITING_STATUSES,
} from './lib/tracker.mjs';

const flags = parseFlags(process.argv.slice(2), ['--summary', '--overdue-only', '--today'],
  'Usage: node followup-cadence.mjs [--summary] [--overdue-only] [--today=YYYY-MM-DD]');

// [first, second, close] in days after the Sent date. null = no nudges.
export const CADENCE = {
  'Festival': [10, 25, 45],
  'Club / Residency': [7, 21, 45],
  'Label Release': [21, 45, 90],
  'Promo / Streams': [7, 14, 30],
  'Press / Interview': [7, 14, 30],
  'Sync / Licensing': [14, 30, 60],
  'Brand / Commercial': [7, 14, 30],
  'Management': [14, 30, 60],
  'Grant / Residency / Fellowship': null,
};

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const toUTC = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((toUTC(b) - toUTC(a)) / 86400000);
const addDays = (s, n) => new Date(toUTC(s) + n * 86400000).toISOString().slice(0, 10);

const TODAY = flags.today && flags.today !== true ? flags.today : localToday();
if (!isIsoDate(TODAY)) { console.error(`--today must be YYYY-MM-DD, got "${TODAY}"`); process.exit(2); }

function followupsByRow() {
  const map = new Map();
  if (!existsSync(FOLLOWUPS_PATH)) return map;
  for (const line of readFileSync(FOLLOWUPS_PATH, 'utf-8').split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) continue;
    const c = line.split('|').slice(1, -1).map((s) => s.trim());
    const row = parseInt(c[1], 10);
    if (!Number.isInteger(row) || !isIsoDate(c[2])) continue;
    if (!map.has(row)) map.set(row, []);
    map.get(row).push({ date: c[2], channel: c[4] || '', note: c[5] || '' });
  }
  return map;
}

function analyze() {
  const t = readTracker();
  if (!t || t.headerIdx === -1) return { error: 'No data/submissions.md yet.' };
  if (t.cols.sent === undefined) return { error: 'The tracker has no Sent column. Add one so follow-ups can be timed.' };
  const log = followupsByRow();
  const items = [];

  for (const row of t.rows) {
    const status = normalizeStatus(get(t, row, 'status'));
    if (!WAITING_STATUSES.has(status)) continue;
    const num = parseInt(get(t, row, 'num'), 10);
    const archetype = normalizeArchetype(get(t, row, 'archetype'));
    const sent = get(t, row, 'sent');
    const base = { num, target: get(t, row, 'target'), archetype, status, sent };

    if (!isIsoDate(sent)) { items.push({ ...base, urgency: 'no-date', action: 'Add the Sent date so this can be timed.' }); continue; }
    const cadence = CADENCE[archetype];
    if (cadence === null) { items.push({ ...base, urgency: 'waiting', action: 'Grant: wait for the decision date. No nudges.' }); continue; }
    if (!cadence) { items.push({ ...base, urgency: 'no-date', action: `Unknown archetype "${archetype}".` }); continue; }

    const done = (log.get(num) ?? []).sort((a, b) => a.date.localeCompare(b.date));
    const daysSinceSent = daysBetween(sent, TODAY);
    const [first, second, close] = cadence;

    let urgency, dueDate, action;
    if (daysSinceSent >= close) {
      urgency = 'close'; dueDate = addDays(sent, close);
      action = 'Past the full cadence. Mark Ghosted, or send one last line if the target is worth it.';
    } else if (done.length === 0) {
      dueDate = addDays(sent, first);
      urgency = daysSinceSent >= first ? 'overdue' : 'ok';
      action = urgency === 'ok' ? `First nudge due ${dueDate}.` : 'Send the first follow-up.';
    } else {
      dueDate = addDays(sent, second);
      urgency = daysSinceSent >= second && done.length < 2 ? 'overdue' : 'ok';
      action = done.length >= 2 ? 'Both nudges sent. Wait for the close date.'
        : urgency === 'ok' ? `Second nudge due ${dueDate}.` : 'Send the second follow-up.';
      if (done.length >= 2) urgency = 'ok';
    }
    items.push({ ...base, daysSinceSent, nudgesSent: done.length, dueDate, daysOverdue: Math.max(0, daysBetween(dueDate, TODAY)), urgency, action });
  }

  const order = { close: 0, overdue: 1, 'no-date': 2, ok: 3, waiting: 4 };
  items.sort((a, b) => order[a.urgency] - order[b.urgency] || (b.daysOverdue ?? 0) - (a.daysOverdue ?? 0));
  return {
    today: TODAY,
    counts: items.reduce((m, i) => ({ ...m, [i.urgency]: (m[i.urgency] ?? 0) + 1 }), {}),
    items,
  };
}

const result = analyze();
if (result.error) { console.error(result.error); process.exit(0); }
if (flags['overdue-only']) result.items = result.items.filter((i) => i.urgency === 'overdue' || i.urgency === 'close');

if (flags.summary) {
  console.log(`\nFollow-ups as of ${result.today}\n`);
  if (!result.items.length) console.log('  Nothing waiting on a reply.\n');
  for (const i of result.items) {
    const tag = { close: 'CLOSE  ', overdue: 'OVERDUE', ok: 'ok     ', waiting: 'waiting', 'no-date': 'NO DATE' }[i.urgency];
    console.log(`  ${tag}  #${i.num} ${i.target} (${i.archetype})  ${i.action}`);
  }
  console.log('');
} else {
  console.log(JSON.stringify(result, null, 2));
}
