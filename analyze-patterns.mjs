#!/usr/bin/env node
/**
 * analyze-patterns.mjs -- what is working, what is going quiet
 *
 * Reads data/submissions.md and groups everything you have actually sent by
 * archetype and territory. Reports reply rate, win rate and ghost rate, and
 * whether your own score bar predicts results. Needs at least 5 sent rows
 * by default; below that it says so rather than guess.
 *
 * Run: node analyze-patterns.mjs                  JSON to stdout
 *      node analyze-patterns.mjs --summary        readable table
 *      node analyze-patterns.mjs --min-threshold=3
 */

import {
  readTracker, get, parseFlags, normalizeStatus, normalizeArchetype, parseScore,
  POSITIVE_STATUSES, WIN_STATUSES,
} from './lib/tracker.mjs';

const flags = parseFlags(process.argv.slice(2), ['--summary', '--min-threshold'],
  'Usage: node analyze-patterns.mjs [--summary] [--min-threshold=N]');
const MIN = Number.isInteger(parseInt(flags['min-threshold'], 10)) ? parseInt(flags['min-threshold'], 10) : 5;

// Anything past "Ready to send" means it left the building.
const WENT_OUT = new Set(['Sent', 'Awaiting response', 'Follow-up due', 'Follow-up sent', 'In conversation',
  'Offer received', 'Negotiating', 'Booked', 'Signed', 'Released', 'Featured', 'Declined (them)', 'Ghosted']);

const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);

function bucket(rows, keyFn) {
  const m = new Map();
  for (const r of rows) {
    const k = keyFn(r) || 'Unknown';
    if (!m.has(k)) m.set(k, { sent: 0, replied: 0, won: 0, ghosted: 0, declined: 0 });
    const b = m.get(k);
    b.sent++;
    if (POSITIVE_STATUSES.has(r.status)) b.replied++;
    if (r.status === 'Declined (them)') b.replied++; // a "no" is still a reply
    if (WIN_STATUSES.has(r.status)) b.won++;
    if (r.status === 'Ghosted') b.ghosted++;
  }
  return [...m.entries()].map(([name, b]) => ({
    name, ...b, replyRate: pct(b.replied, b.sent), winRate: pct(b.won, b.sent), ghostRate: pct(b.ghosted, b.sent),
  })).sort((a, b) => b.sent - a.sent);
}

function analyze() {
  const t = readTracker();
  if (!t || t.headerIdx === -1) return { error: 'No data/submissions.md yet.' };
  const all = t.rows.map((r) => ({
    num: get(t, r, 'num'),
    target: get(t, r, 'target'),
    archetype: normalizeArchetype(get(t, r, 'archetype')) ?? get(t, r, 'archetype'),
    territory: get(t, r, 'territory'),
    score: parseScore(get(t, r, 'score')),
    status: normalizeStatus(get(t, r, 'status')),
  }));
  const sent = all.filter((r) => WENT_OUT.has(r.status));
  if (sent.length < MIN) {
    return { error: `Not enough data: ${sent.length}/${MIN} rows sent so far. Keep sending and come back.` };
  }

  const byArchetype = bucket(sent, (r) => r.archetype);
  const byTerritory = bucket(sent, (r) => r.territory);
  const insights = [];

  const lowScoreSent = sent.filter((r) => r.score !== null && r.score < 3.5);
  if (lowScoreSent.length) {
    const lowGood = lowScoreSent.filter((r) => POSITIVE_STATUSES.has(r.status)).length;
    insights.push(`${lowScoreSent.length} of ${sent.length} sends were under your 3.5 bar; ${lowGood} got a positive reply. ` +
      (lowGood === 0 ? 'The bar is doing its job. Hold it.' : 'If that is a decent share, the bar may be too strict for that archetype.'));
  }
  const positives = sent.filter((r) => POSITIVE_STATUSES.has(r.status) && r.score !== null);
  if (positives.length >= 3) {
    insights.push(`Lowest score among positive replies: ${Math.min(...positives.map((r) => r.score))}. Nothing under that has worked yet.`);
  }
  for (const b of byArchetype.filter((x) => x.sent >= MIN)) {
    if (b.replied === 0) insights.push(`${b.name}: ${b.sent} sent, no replies. Change the pitch angle or stop sending until something changes.`);
    else if (b.ghostRate >= 60) insights.push(`${b.name}: ${b.ghostRate}% ghosted. Check the legitimacy block and the first-line hook.`);
  }
  for (const b of byTerritory.filter((x) => x.sent >= MIN && x.replied === 0)) {
    insights.push(`${b.name}: ${b.sent} sent, no replies. Check whether those targets cover costs and read your language.`);
  }
  const best = byArchetype.filter((x) => x.sent >= 3).sort((a, b) => b.replyRate - a.replyRate)[0];
  if (best && best.replyRate > 0) insights.push(`Best reply rate: ${best.name} at ${best.replyRate}% (${best.replied}/${best.sent}). Lean into it.`);

  return {
    total: all.length, sent: sent.length, minThreshold: MIN,
    replyRate: pct(sent.filter((r) => POSITIVE_STATUSES.has(r.status) || r.status === 'Declined (them)').length, sent.length),
    winRate: pct(sent.filter((r) => WIN_STATUSES.has(r.status)).length, sent.length),
    byArchetype, byTerritory, insights,
  };
}

const result = analyze();
if (result.error) {
  if (flags.summary) console.log(result.error); else console.log(JSON.stringify({ error: result.error }, null, 2));
  process.exit(0);
}

if (flags.summary) {
  console.log(`\nPatterns: ${result.sent} sent of ${result.total} logged. Reply rate ${result.replyRate}%, win rate ${result.winRate}%\n`);
  const table = (title, rows) => {
    console.log(title);
    for (const b of rows) console.log(`  ${b.name.padEnd(34)} sent ${String(b.sent).padStart(3)}  replied ${String(b.replyRate).padStart(3)}%  won ${String(b.winRate).padStart(3)}%  ghosted ${String(b.ghostRate).padStart(3)}%`);
    console.log('');
  };
  table('By archetype', result.byArchetype);
  table('By territory', result.byTerritory);
  if (result.insights.length) { console.log('What this says'); result.insights.forEach((i) => console.log(`  - ${i}`)); console.log(''); }
} else {
  console.log(JSON.stringify(result, null, 2));
}
