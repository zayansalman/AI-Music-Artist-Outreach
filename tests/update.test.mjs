import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const CODE = resolve(import.meta.dirname, '..');

test('update-system rejects unknown commands and flags', () => {
  for (const args of [[], ['bogus'], ['apply', '--upstream'], ['check', '--nope']]) {
    assert.equal(spawnSync('node', [join(CODE, 'update-system.mjs'), ...args]).status, 2, args.join(' '));
  }
});

test('.upstream.json records the career-ops base we follow', () => {
  const m = JSON.parse(readFileSync(join(CODE, '.upstream.json'), 'utf-8'));
  assert.equal(m.repo, 'career-ops-hq/career-ops');
  assert.match(m.basedOn.commit, /^[0-9a-f]{40}$/);
  assert.match(m.basedOn.version, /^\d+\.\d+\.\d+$/);
});

test('version files agree', () => {
  const v = readFileSync(join(CODE, 'VERSION'), 'utf-8').trim();
  assert.equal(JSON.parse(readFileSync(join(CODE, 'package.json'), 'utf-8')).version, v);
  assert.equal(JSON.parse(readFileSync(join(CODE, '.release-please-manifest.json'), 'utf-8'))['.'], v);
});
