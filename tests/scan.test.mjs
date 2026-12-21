import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const CODE = resolve(import.meta.dirname, '..');
const { urlKey, parseRobots } = await import(join(CODE, 'scan.mjs'));

test('urlKey treats tracking params, www and trailing slash as the same page', () => {
  assert.equal(urlKey('https://www.Example.com/open-call/?utm_source=ig#x'), urlKey('https://example.com/open-call'));
  assert.notEqual(urlKey('https://example.com/a?id=1'), urlKey('https://example.com/a?id=2'));
});

test('robots parser honours the longest matching rule', () => {
  const rules = parseRobots('User-agent: *\nDisallow: /private\nAllow: /private/ok\n\nUser-agent: other\nDisallow: /');
  assert.deepEqual(rules, [{ path: '/private', allow: false }, { path: '/private/ok', allow: true }]);
});

test('scan refuses unknown flags and flags missing a value', () => {
  for (const args of [['--bogus'], ['--portal']]) {
    const r = spawnSync('node', [join(CODE, 'scan.mjs'), ...args], { encoding: 'utf-8' });
    assert.equal(r.status, 2);
  }
});

test('scan without portals.yml points at setup', () => {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-scan-'));
  const r = spawnSync('node', [join(CODE, 'scan.mjs'), '--no-browser'], { encoding: 'utf-8', env: { ...process.env, MUSIC_OPS_ROOT: root } });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /node setup\.mjs/);
});

test('scan dry run on an empty portals file finds nothing and writes nothing', () => {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-scan-'));
  writeFileSync(join(root, 'portals.yml'), 'festivals: []\n');
  const r = spawnSync('node', [join(CODE, 'scan.mjs'), '--dry-run', '--no-browser'], { encoding: 'utf-8', env: { ...process.env, MUSIC_OPS_ROOT: root } });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Scanning 0 portals/);
});
