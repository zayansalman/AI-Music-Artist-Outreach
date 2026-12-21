import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, existsSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const CODE = resolve(import.meta.dirname, '..');

function sandbox(tracker) {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-test-'));
  mkdirSync(join(root, 'data'), { recursive: true });
  mkdirSync(join(root, 'reports'), { recursive: true });
  if (tracker !== undefined) writeFileSync(join(root, 'data', 'submissions.md'), tracker);
  return root;
}
const run = (root, script, ...args) =>
  spawnSync('node', [join(CODE, script), ...args], { env: { ...process.env, MUSIC_OPS_ROOT: root }, encoding: 'utf-8' });

const HEAD = '| # | Logged | Archetype | Target | Territory | Score | Status | Sent | Report | Notes |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n';
const row = (n, arch, target, score, status, sent = '', report = '') =>
  `| ${n} | 2026-01-01 | ${arch} | ${target} | EU | ${score} | ${status} | ${sent} | ${report} |  |\n`;

test('scripts refuse unknown arguments', () => {
  const root = sandbox(HEAD);
  for (const s of ['merge-tracker.mjs', 'dedup-tracker.mjs', 'normalize-statuses.mjs', 'verify-pipeline.mjs', 'followup-cadence.mjs']) {
    const r = run(root, s, 'surprise');
    assert.equal(r.status, 2, `${s} should exit 2`);
    assert.match(r.stderr, /Unknown argument/);
  }
});

test('normalize maps loose statuses and archetypes, reports unknowns', () => {
  const root = sandbox(HEAD + row(1, 'club', 'A', '4', 'Outreach sent') + row(2, 'Label Release', 'B', '4', '**Replied** 2026-01-02') + row(3, 'Festival', 'C', '4', 'banana'));
  const r = run(root, 'normalize-statuses.mjs');
  assert.equal(r.status, 0);
  const out = readFileSync(join(root, 'data', 'submissions.md'), 'utf-8');
  assert.match(out, /Club \/ Residency/);
  assert.match(out, /\| Sent \|/);
  assert.match(out, /\| In conversation \|/);
  assert.match(r.stdout, /Could not map 1/);
  assert.ok(existsSync(join(root, 'data', 'submissions.md.bak')));
});

test('dedup keeps the highest score and promotes the furthest status', () => {
  const root = sandbox(HEAD + row(1, 'Festival', 'Boiler Fest Ltd.', '3.9', 'Booked') + row(2, 'Festival', 'boiler fest', '4.4', 'Evaluated'));
  const r = run(root, 'dedup-tracker.mjs');
  assert.equal(r.status, 0);
  const out = readFileSync(join(root, 'data', 'submissions.md'), 'utf-8');
  assert.equal((out.match(/Festival/g) || []).length, 1);
  assert.match(out, /4\.4 \| Booked/);
});

test('dedup keeps two editions apart when their reports differ', () => {
  const root = sandbox(HEAD + row(1, 'Festival', 'Maré Viva', '4', 'Sent', '2026-01-01', '[001](reports/001.md)') + row(2, 'Festival', 'Maré Viva', '4', 'Evaluated', '', '[009](reports/009.md)'));
  run(root, 'dedup-tracker.mjs');
  assert.equal((readFileSync(join(root, 'data', 'submissions.md'), 'utf-8').match(/Maré Viva/g) || []).length, 2);
});

test('merge adds new rows at the top, skips lower scores, updates higher ones', () => {
  const root = sandbox(HEAD + row(1, 'Label Release', 'Cais Records', '4.0', 'Sent', '2026-01-02'));
  const add = join(root, 'batch', 'tracker-additions');
  mkdirSync(add, { recursive: true });
  writeFileSync(join(add, '1.tsv'), 'Cais Records\tlabel\tEU\t3.5\tEvaluated\t\t\n');            // lower: skip
  writeFileSync(join(add, '2.tsv'), 'Sala Azul\tclub\tPortugal\t4.1\tEvaluated\t\tnew\n');       // new
  writeFileSync(join(add, '3.tsv'), 'Cais Records\tLabel Release\tEU\t4.6\tDrafted\t\tre-listed\n'); // higher: update
  const r = run(root, 'merge-tracker.mjs', '--verify');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const out = readFileSync(join(root, 'data', 'submissions.md'), 'utf-8');
  assert.match(out, /\| 2 \|.*Sala Azul/);
  assert.match(out, /4\.6 \| Sent/); // status not moved backwards
  assert.ok(existsSync(join(add, 'merged', '1.tsv')));
  assert.ok(out.indexOf('Sala Azul') < out.indexOf('Cais Records'));
});

test('merge creates the tracker on first run and rejects bad statuses', () => {
  const root = sandbox();
  const add = join(root, 'batch', 'tracker-additions');
  mkdirSync(add, { recursive: true });
  writeFileSync(join(add, '1.tsv'), 'Fundo Radio\tpromo\tPT\t3.8\tEvaluated\t\t\nBad Row\tfestival\tPT\t4\tmaybe\t\t\n');
  const r = run(root, 'merge-tracker.mjs');
  assert.equal(r.status, 0);
  assert.match(readFileSync(join(root, 'data', 'submissions.md'), 'utf-8'), /Fundo Radio/);
  assert.match(r.stderr, /unknown status "maybe"/);
});

test('verify catches bad rows and prints a fix hint', () => {
  const root = sandbox(HEAD + row(1, 'Festival', 'A', '9', 'Sent') + row(1, 'Festival', 'B', '4', 'Whatever'));
  const r = run(root, 'verify-pipeline.mjs');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /not between 0 and 5/);
  assert.match(r.stdout, /unknown status/);
  assert.match(r.stdout, /number used twice/);
  assert.match(r.stdout, /fix:/);
});

test('verify refuses report links that leave reports/', () => {
  const root = sandbox(HEAD + row(1, 'Festival', 'A', '4', 'Evaluated', '', '[x](../secrets.md)'));
  assert.match(run(root, 'verify-pipeline.mjs').stdout, /leaves reports/);
});

test('followup flags overdue rows by archetype cadence and grants wait', () => {
  const root = sandbox(HEAD +
    row(1, 'Festival', 'Fest', '4', 'Sent', '2026-01-01') +        // 10 days -> overdue by Jan 20
    row(2, 'Grant / Residency / Fellowship', 'Grant', '4', 'Awaiting response', '2026-01-01') +
    row(3, 'Label Release', 'Label', '4', 'Sent', '2026-01-15') +  // 21 days -> not yet
    row(4, 'Club / Residency', 'Club', '4', 'Sent', '2025-10-01'));  // past close
  const r = run(root, 'followup-cadence.mjs', '--today=2026-01-20');
  const j = JSON.parse(r.stdout);
  const by = Object.fromEntries(j.items.map((i) => [i.num, i.urgency]));
  assert.deepEqual(by, { 1: 'overdue', 2: 'waiting', 3: 'ok', 4: 'close' });
  assert.equal(j.items[0].num, 4); // close sorts first
});

test('followup counts nudges already sent', () => {
  const root = sandbox(HEAD + row(1, 'Festival', 'Fest', '4', 'Sent', '2026-01-01'));
  writeFileSync(join(root, 'data', 'follow-ups.md'), '| # | Row | Date | Target | Channel | Note |\n| --- | --- | --- | --- | --- | --- |\n| 1 | 1 | 2026-01-12 | Fest | Email | nudge |\n');
  const j = JSON.parse(run(root, 'followup-cadence.mjs', '--today=2026-01-20').stdout);
  assert.equal(j.items[0].nudgesSent, 1);
  assert.equal(j.items[0].urgency, 'ok'); // second nudge not due until day 25
});

test('CRLF trackers survive a rewrite as CRLF', () => {
  const root = sandbox((HEAD + row(1, 'club', 'A', '4', 'sent')).replace(/\n/g, '\r\n'));
  run(root, 'normalize-statuses.mjs');
  const out = readFileSync(join(root, 'data', 'submissions.md'), 'utf-8');
  assert.ok(out.includes('\r\n') && !/[^\r]\n/.test(out));
});

test('a symlinked tracker is refused', () => {
  const root = sandbox();
  const real = join(root, 'real.md');
  writeFileSync(real, HEAD + row(1, 'club', 'A', '4', 'sent'));
  symlinkSync(real, join(root, 'data', 'submissions.md'));
  const r = run(root, 'normalize-statuses.mjs');
  assert.equal(r.status, 2);
  assert.match(r.stderr, /symlink/);
});

test('patterns says so when there is not enough data', () => {
  const root = sandbox(HEAD + row(1, 'club', 'A', '4', 'Sent', '2026-01-01'));
  assert.match(run(root, 'analyze-patterns.mjs').stdout, /Not enough data/);
});

test('the example artist passes doctor, verify and sync-check', () => {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-example-'));
  const env = { ...process.env, MUSIC_OPS_ROOT: root };
  assert.equal(spawnSync('node', [join(CODE, 'setup.mjs'), '--example'], { env }).status, 0);
  const doc = spawnSync('node', [join(CODE, 'doctor.mjs'), '--check-data'], { env, encoding: 'utf-8' });
  assert.equal(doc.status, 0, doc.stdout);
  assert.equal(spawnSync('node', [join(CODE, 'sync-check.mjs')], { env }).status, 0);
  // setup never overwrites
  writeFileSync(join(root, 'epk.md'), 'mine');
  spawnSync('node', [join(CODE, 'setup.mjs'), '--example'], { env });
  assert.equal(readFileSync(join(root, 'epk.md'), 'utf-8'), 'mine');
  rmSync(root, { recursive: true, force: true });
});
