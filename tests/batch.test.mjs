import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const CODE = resolve(import.meta.dirname, '..');
const runner = join(CODE, 'batch', 'batch-runner.sh');

function sandbox(inputRows, claudeBody) {
  const root = mkdtempSync(join(tmpdir(), 'music-ops-batch-'));
  mkdirSync(join(root, 'batch'), { recursive: true });
  mkdirSync(join(root, 'bin'));
  writeFileSync(join(root, 'batch', 'batch-input.tsv'), 'id\turl\tsource\tnotes\n' + inputRows);
  writeFileSync(join(root, 'bin', 'claude'), `#!/bin/bash\n${claudeBody}\n`);
  chmodSync(join(root, 'bin', 'claude'), 0o755);
  return root;
}
const run = (root, ...args) => spawnSync('bash', [runner, ...args], {
  encoding: 'utf-8', env: { ...process.env, PATH: `${join(root, 'bin')}:${process.env.PATH}`, MUSIC_OPS_ROOT: root },
});

test('batch runner scores, merges into the tracker and skips low scores', () => {
  const root = sandbox('1\thttps://example.com/a\tscan\t\n2\thttps://example.com/b\tscan\t\n',
    `case "$*" in *"example.com/a "*) printf 'Cais Records\\tLabel Release\\tPT\\t4.4\\tHigh\\tGood fit.\\thttps://example.com/a\\n';; *) printf 'Pay Fest\\tFestival\\tPT\\t2.1\\tSuspicious\\tRED: pay to play.\\thttps://example.com/b\\n';; esac`);
  const r = run(root, '--parallel', '2');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const t = readFileSync(join(root, 'data', 'submissions.md'), 'utf-8');
  assert.match(t, /Cais Records.*Evaluated/);
  assert.match(t, /Pay Fest.*Skipped/);
});

test('batch runner marks bad output as failed and retries only on request', () => {
  const root = sandbox('1\thttps://example.com/a\tscan\t\n', `echo "I cannot do that"`);
  run(root);
  assert.match(readFileSync(join(root, 'batch', 'batch-state.tsv'), 'utf-8'), /1\tfailed\t1/);
  const again = run(root, '--retry-failed');
  assert.match(readFileSync(join(root, 'batch', 'batch-state.tsv'), 'utf-8'), /1\tfailed\t2/);
  assert.match(again.stdout, /To process: 1/);
  const third = run(root, '--retry-failed');
  assert.match(third.stdout, /To process: 0/);
});

test('batch runner refuses non-http urls and unknown flags', () => {
  const root = sandbox('1\tfile:///etc/passwd\tx\t\n', `printf 'X\\tFestival\\tPT\\t4.0\\tHigh\\tx\\tx\\n'`);
  run(root);
  assert.match(readFileSync(join(root, 'batch', 'batch-state.tsv'), 'utf-8'), /failed\t1\tnot an http/);
  assert.equal(run(root, '--bogus').status, 2);
});
