#!/usr/bin/env node

/**
 * doctor.mjs -- first-run and health check for music-ops
 *
 * Prints a pass/fail checklist with the exact fix for anything missing.
 *
 *   node doctor.mjs              setup checklist
 *   node doctor.mjs --check-data read-only look at data/ as well (tracker health)
 */

import { existsSync, mkdirSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { execFileSync } from 'child_process';
import { ROOT, CODE_ROOT } from './lib/tracker.mjs';

const args = process.argv.slice(2);
for (const a of args) {
  if (a !== '--check-data') { console.error(`Unknown argument: ${a}\nUsage: node doctor.mjs [--check-data]`); process.exit(2); }
}

const isTTY = process.stdout.isTTY;
const green = (s) => (isTTY ? `\x1b[32m${s}\x1b[0m` : s);
const red = (s) => (isTTY ? `\x1b[31m${s}\x1b[0m` : s);
const yellow = (s) => (isTTY ? `\x1b[33m${s}\x1b[0m` : s);
const dim = (s) => (isTTY ? `\x1b[2m${s}\x1b[0m` : s);

const NODE_MIN = 20;

function checkNode() {
  const [major] = process.versions.node.split('.').map(Number);
  return major >= NODE_MIN
    ? { pass: true, label: `Node.js >= ${NODE_MIN} (v${process.versions.node})` }
    : { pass: false, label: `Node.js >= ${NODE_MIN} (found v${process.versions.node})`, fix: 'Install a current Node.js from https://nodejs.org' };
}

// Report missing packages by name before anything tries to load them.
function checkDependencies() {
  const missing = ['js-yaml', 'playwright'].filter((pkg) => !existsSync(join(CODE_ROOT, 'node_modules', pkg)));
  return missing.length === 0
    ? { pass: true, label: 'Dependencies installed' }
    : { pass: false, label: `Missing packages: ${missing.join(', ')}`, fix: 'Run: npm install' };
}

async function checkPlaywright() {
  const fix = 'Run: npx playwright install chromium   (only needed to make EPK PDFs)';
  try {
    const { chromium } = await import('playwright');
    return existsSync(chromium.executablePath())
      ? { pass: true, label: 'Playwright chromium installed' }
      : { pass: false, optional: true, label: 'Playwright chromium not installed (PDF EPKs only)', fix };
  } catch {
    return { pass: false, optional: true, label: 'Playwright chromium not installed (PDF EPKs only)', fix };
  }
}

async function checkYaml(rel, label, fix) {
  const path = join(ROOT, rel);
  if (!existsSync(path)) return { pass: false, label: `${label} not found`, fix };
  try {
    const yaml = (await import('js-yaml')).default;
    const doc = yaml.load(readFileSync(path, 'utf-8'));
    if (!doc || typeof doc !== 'object') return { pass: false, label: `${rel} is empty`, fix: `Fill in ${rel}` };
    return { pass: true, label: `${rel} found` };
  } catch (e) {
    return { pass: false, label: `${rel} is not valid YAML`, fix: `Line ${e.mark ? e.mark.line + 1 : '?'}: ${e.reason ?? e.message}` };
  }
}

function checkFile(rel, fix) {
  return existsSync(join(ROOT, rel)) ? { pass: true, label: `${rel} found` } : { pass: false, label: `${rel} not found`, fix };
}

function checkFonts() {
  const dir = join(CODE_ROOT, 'fonts');
  try {
    return readdirSync(dir).length > 0
      ? { pass: true, label: 'Fonts ready' }
      : { pass: false, label: 'fonts/ is empty', fix: 'Restore fonts/ from the repo: git checkout -- fonts' };
  } catch {
    return { pass: false, label: 'fonts/ not found', fix: 'Restore fonts/ from the repo: git checkout -- fonts' };
  }
}

function checkDir(name) {
  const dir = join(ROOT, name);
  if (existsSync(dir)) return { pass: true, label: `${name}/ ready` };
  try { mkdirSync(dir, { recursive: true }); return { pass: true, label: `${name}/ ready (created)` }; }
  catch { return { pass: false, label: `${name}/ could not be created`, fix: `Run: mkdir ${name}` }; }
}

async function main() {
  console.log('\nmusic-ops doctor');
  console.log('================\n');

  const setup = 'Run: node setup.mjs   (copies the templates into place, never overwrites)';
  const checks = [
    checkNode(),
    checkDependencies(),
    await checkPlaywright(),
    checkFile('epk.md', setup),
    await checkYaml('config/profile.yml', 'config/profile.yml', setup),
    checkFile('modes/_profile.md', setup),
    await checkYaml('portals.yml', 'portals.yml', setup),
    (existsSync(join(CODE_ROOT, 'templates/epk-template.html')) ? { pass: true, label: 'templates/epk-template.html found' } : { pass: false, label: 'templates/epk-template.html not found', fix: 'Restore it: git checkout -- templates' }),
    checkFonts(),
    checkDir('data'), checkDir('output'), checkDir('reports'),
  ];

  let failures = 0;
  for (const r of checks) {
    if (r.pass) { console.log(`${green('ok')}  ${r.label}`); continue; }
    if (r.optional) { console.log(`${yellow('!!')}  ${r.label}`); for (const hint of [].concat(r.fix)) console.log(`      ${dim('-> ' + hint)}`); continue; }
    failures++;
    console.log(`${red('x ')}  ${r.label}`);
    for (const hint of [].concat(r.fix)) console.log(`      ${dim('-> ' + hint)}`);
  }

  if (args.includes('--check-data')) {
    console.log(`\n${yellow('Data check')} (read-only)`);
    try { execFileSync('node', [join(CODE_ROOT, 'verify-pipeline.mjs')], { stdio: 'inherit', env: process.env }); }
    catch { failures++; }
  }

  console.log('');
  if (failures > 0) {
    console.log(`Result: ${failures} issue${failures === 1 ? '' : 's'}. Fix them and run \`npm run doctor\` again.`);
    process.exit(1);
  }
  console.log('Result: all checks passed. Run `claude` in this folder to start.');
}

main().catch((err) => { console.error('doctor.mjs failed:', err.message); process.exit(1); });
