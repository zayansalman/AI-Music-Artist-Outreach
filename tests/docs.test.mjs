import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const CODE = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(join(CODE, p), 'utf-8');
const docs = ['README.md', 'CLAUDE.md', 'AGENTS.md', 'GETTING_STARTED.md', 'CONTRIBUTING.md',
  ...readdirSync(join(CODE, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`),
  ...readdirSync(join(CODE, 'modes')).map((f) => `modes/${f}`)];

// Files that are created by the artist, not shipped.
const USER_FILES = new Set(['portals.yml', 'epk.md', 'article-digest.md', 'config/profile.yml', 'modes/_profile.md',
  'data/submissions.md', 'data/pipeline.md', 'data/follow-ups.md', 'data/scan-history.tsv', 'data/djs.yml', 'data/managers.yml',
  'batch/batch-input.tsv', 'batch/batch-state.tsv', 'cv.md']);

test('every script a doc tells you to run exists', () => {
  const missing = [];
  for (const d of docs) {
    for (const m of read(d).matchAll(/\bnode\s+(?:\.\/)?([\w./-]+\.mjs)/g)) {
      if (!existsSync(join(CODE, m[1]))) missing.push(`${d}: node ${m[1]}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('every mode the router lists has a mode file', () => {
  const skill = read('.claude/skills/music-ops/SKILL.md');
  const hint = skill.match(/argument-hint: "\[(.*?)\]"/)[1].split('|').map((s) => s.trim());
  const missing = hint.filter((m) => !existsSync(join(CODE, 'modes', `${m}.md`)));
  assert.deepEqual(missing, []);
  const files = readdirSync(join(CODE, 'modes')).filter((f) => !f.startsWith('_')).map((f) => f.replace(/\.md$/, ''));
  assert.deepEqual(files.filter((f) => !hint.includes(f)), [], 'mode files not in the router');
});

test('modes and docs only link to files that exist', () => {
  const missing = [];
  for (const d of docs) {
    for (const m of read(d).matchAll(/`((?:modes|templates|docs|examples|config|lib|batch)\/[\w./{}#-]+\.(?:md|yml|mjs|html|sh|tsv))`/g)) {
      const p = m[1];
      if (/[{}#]/.test(p) || USER_FILES.has(p)) continue;
      if (/\.example\.|\.template\./.test(p) || existsSync(join(CODE, p))) continue;
      missing.push(`${d}: ${p}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('no mode hardcodes a particular artist', () => {
  const offenders = [];
  for (const f of readdirSync(join(CODE, 'modes'))) {
    const t = read(`modes/${f}`);
    if (/SupahFunk|Bedheadz|Dhaka|Bangladesh/i.test(t)) offenders.push(f);
  }
  assert.deepEqual(offenders, []);
});

test('blank templates carry no personal details', () => {
  for (const f of ['config/profile.example.yml', 'templates/epk.template.md', 'templates/article-digest.template.md']) {
    const t = read(f);
    assert.doesNotMatch(t, /@(gmail|icloud|hotmail|yahoo|outlook)\./i, f);
    assert.doesNotMatch(t.replace(/examples\/zayan-khan\/[\w.-]+/g, ''), /zayan/i, f);
  }
});

test('the example folder marks its tracker rows as sample data and has no phone or private notes', () => {
  for (const f of ['submissions.md', 'follow-ups.md']) {
    assert.match(read(`examples/zayan-khan/${f}`), /SAMPLE DATA/, f);
  }
  const rows = read('examples/zayan-khan/submissions.md').split('\n').filter((l) => /^\| \d+ /.test(l));
  assert.ok(rows.length >= 3);
  for (const r of rows) assert.match(r, /\(sample\)/, r);
  assert.match(read('examples/zayan-khan/README.md'), /sample data/i);
  assert.doesNotMatch(read('examples/zayan-khan/profile.yml'), /^\s*phone:\s*"\+?\d/m);
});
