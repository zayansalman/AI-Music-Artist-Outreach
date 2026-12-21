import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const CODE = resolve(import.meta.dirname, '..');
const build = (root, ...args) => spawnSync('node', [join(CODE, 'build-epk.mjs'), ...args], { encoding: 'utf-8', env: { ...process.env, MUSIC_OPS_ROOT: root } });

test('the example EPK builds to HTML with real content and no leftover placeholders', () => {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-epk-'));
  const r = build(root, '--example', '--html-only', '--for=Sample Label', '--out=' + join(root, 'epk'));
  assert.equal(r.status, 0, r.stderr);
  const html = readFileSync(join(root, 'epk.html'), 'utf-8');
  assert.match(html, /Zayan Khan/);
  assert.match(html, /Prepared for Sample Label/);
  assert.match(html, /500K\+/);
  assert.doesNotMatch(html, /\{\{/);
});

test('EPK output is HTML-escaped', () => {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-epk-'));
  const r = build(root, '--example', '--html-only', '--for=<script>x</script>', '--out=' + join(root, 'epk'));
  assert.equal(r.status, 0);
  assert.doesNotMatch(readFileSync(join(root, 'epk.html'), 'utf-8'), /<script>x/);
});

test('build-epk without a profile points at setup', () => {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-epk-'));
  const r = build(root, '--html-only');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /node setup\.mjs/);
});

const CHROME = process.env.MUSIC_OPS_CHROME;
test('the example EPK renders to a one-page PDF', { skip: !CHROME || !existsSync(CHROME) ? 'set MUSIC_OPS_CHROME to a Chrome binary to run this' : false }, () => {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-epk-'));
  const r = build(root, '--example', '--out=' + join(root, 'epk'));
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /1 page/);
  assert.ok(readFileSync(join(root, 'epk.pdf')).subarray(0, 4).toString() === '%PDF');
});
