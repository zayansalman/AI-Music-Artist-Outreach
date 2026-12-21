#!/usr/bin/env node
/**
 * build-epk.mjs -- one-page EPK from your profile and bio
 *
 *   node build-epk.mjs                      uses config/profile.yml + epk.md
 *   node build-epk.mjs --example            builds the example EPK (Zayan Khan, public details)
 *   node build-epk.mjs --for="Cais Records" adds "Prepared for ..." to the footer
 *   node build-epk.mjs --bio=long           uses the long bio instead of the 80-word one
 *   node build-epk.mjs --html-only          skip the PDF (no browser needed)
 *   node build-epk.mjs --out=output/my-epk  output path without extension
 *
 * Reads ONLY what you wrote: numbers come from config/profile.yml, words from
 * epk.md. Nothing is invented. Output goes to output/ (never tracked by git).
 * Writes HTML always, PDF unless --html-only. For the PDF you need Playwright's
 * chromium, or point MUSIC_OPS_CHROME at any Chrome/Chromium binary.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'fs';
import { join, dirname, resolve, extname } from 'path';
import yaml from 'js-yaml';
import { ROOT, CODE_ROOT, parseFlags } from './lib/tracker.mjs';

const flags = parseFlags(process.argv.slice(2), ['--example', '--for', '--bio', '--html-only', '--out', '--profile', '--epk'],
  'Usage: node build-epk.mjs [--example] [--for=NAME] [--bio=short|long] [--html-only] [--out=PATH]');

const base = flags.example ? join(CODE_ROOT, 'examples', 'zayan-khan') : null;
const profilePath = resolve(flags.profile || (base ? join(base, 'profile.yml') : join(ROOT, 'config', 'profile.yml')));
const epkPath = resolve(flags.epk || (base ? join(base, 'epk.md') : join(ROOT, 'epk.md')));
const bioKind = flags.bio === 'long' ? 'long' : 'short';
if (flags.bio && !['short', 'long'].includes(flags.bio)) { console.error('--bio must be short or long'); process.exit(2); }

for (const [p, hint] of [[profilePath, 'node setup.mjs'], [epkPath, 'node setup.mjs']]) {
  if (!existsSync(p)) { console.error(`Not found: ${p}\nRun: ${hint}   (or try: node build-epk.mjs --example)`); process.exit(1); }
}

const profile = yaml.load(readFileSync(profilePath, 'utf-8')) ?? {};
const epk = readFileSync(epkPath, 'utf-8').replace(/\r\n/g, '\n');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Split epk.md into sections keyed by lowercase heading text.
function sections(md) {
  const out = {};
  let key = null;
  for (const line of md.split('\n')) {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (m) { key = m[1].toLowerCase(); out[key] = []; } else if (key) out[key].push(line);
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join('\n').trim()]));
}
const sec = sections(epk);
const find = (prefix) => Object.entries(sec).find(([k]) => k.startsWith(prefix))?.[1] ?? '';

const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(?<!\*)\*(?!\*)(.+?)\*/g, '<em>$1</em>');
const para = (s) => inline(s.replace(/\n+/g, ' ').trim());
const bullets = (s) => s.split('\n').map((l) => l.match(/^\s*[-*]\s+(.*)$/)?.[1]).filter(Boolean);

const a = profile.artist ?? {};
const missing = [];
if (!a.stage_name) missing.push('artist.stage_name');
if (!a.booking_email) missing.push('artist.booking_email');
if (missing.length) { console.error(`config profile is missing: ${missing.join(', ')}`); process.exit(1); }

// Hero: embed the image so the HTML stands alone. Fall back to initials.
function heroBlock() {
  const rel = profile.visuals?.hero_image;
  if (rel) {
    const p = resolve(flags.example ? base : ROOT, rel);
    const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }[extname(p).toLowerCase()];
    if (existsSync(p) && mime) {
      if (statSync(p).size > 3_000_000) console.warn(`Hero image is over 3 MB (${p}). Compress it so the EPK is easy to email.`);
      return `<img class="hero-img" src="data:${mime};base64,${readFileSync(p).toString('base64')}" alt="${esc(a.stage_name)}" />`;
    }
    console.warn(`Hero image not found or not jpg/png/webp: ${rel}. Using initials.`);
  }
  const initials = a.stage_name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return `<div class="hero-img mono">${esc(initials)}</div>`;
}

// Metrics: only tiles with a real value.
function metricsBlock() {
  const m = profile.metrics ?? {};
  const tiles = [];
  if (m.total_plays) tiles.push([String(m.total_plays).replace(/^(\d+)000\+?$/, '$1K+'), 'total plays']);
  if (m.years_active) tiles.push([`${m.years_active}+`, 'years active']);
  if (m.projects_count > 1) tiles.push([m.projects_count, 'projects']);
  if (a.base_city) tiles.push([a.base_city, 'based in']);
  return tiles.map(([n, l]) => `<div class="metric"><div class="n">${esc(n)}</div><div class="l">${esc(l)}</div></div>`).join('');
}

function pressSection() {
  const quotes = find('press');
  const items = [];
  const lines = quotes.split('\n').filter((l) => l.startsWith('>')).map((l) => l.replace(/^>\s?/, '').trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i += 2) {
    items.push(`<div class="quote">${inline(lines[i].replace(/^["“]|["”]$/g, ''))}<span class="src">${inline(lines[i + 1] ?? '')}</span></div>`);
  }
  return items.length ? `<h2>Press</h2>\n  <div>${items.join('\n')}</div>` : '';
}

const links = Object.entries(profile.links ?? {}).filter(([, v]) => v && /^https?:\/\//.test(v));
const linksBlock = links.map(([k, v]) => `<a href="${esc(v)}">${esc(k.replace(/_/g, ' '))}</a>`).join('');

const colour = (v, d) => (/^#[0-9a-fA-F]{3,8}$/.test(v ?? '') ? v : d);
const bio = bioKind === 'long' ? (find('long bio') || find('short bio')) : (find('short bio') || find('long bio'));
if (!bio) console.warn('epk.md has no "Short bio" or "Long bio" section; the bio will be empty.');

const values = {
  'artist.stage_name': esc(a.stage_name),
  'positioning.one_liner': esc(profile.positioning?.one_liner ?? ''),
  'brand.background': colour(profile.visuals?.brand_colors?.background, '#0a0a0a'),
  'brand.accent': colour(profile.visuals?.brand_colors?.accent, '#C9FF3B'),
  'artist.booking_email': esc(a.booking_email),
  'artist.website': esc(a.website ?? ''),
  'artist.base_city': esc(a.base_city ?? ''),
  'artist.base_country': esc(a.base_country ?? ''),
  hero_block: heroBlock(),
  bio_short: para(bio),
  sonic_dna: bullets(find('sonic dna')).map(esc).join(' &middot; ') || para(find('sonic dna')),
  metrics_block: metricsBlock(),
  press_section: pressSection(),
  credits_list: bullets(find('selected credits')).map((c) => `<li>${inline(c)}</li>`).join(''),
  links_block: linksBlock,
  for_line: flags.for && flags.for !== true ? `<div class="for">Prepared for ${esc(flags.for)}</div>` : '',
};

let html = readFileSync(join(CODE_ROOT, 'templates', 'epk-template.html'), 'utf-8');
html = html.replace(/\{\{([\w.]+)\}\}/g, (_, k) => {
  if (!(k in values)) throw new Error(`Template placeholder {{${k}}} has no value in build-epk.mjs`);
  return values[k];
});

const slug = a.stage_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const stamp = new Date().toISOString().slice(0, 10);
const outBase = resolve(flags.out && flags.out !== true ? flags.out : join(ROOT, 'output', `epk-${slug}-${stamp}`));
mkdirSync(dirname(outBase), { recursive: true });
writeFileSync(`${outBase}.html`, html);
console.log(`HTML: ${outBase}.html`);

if (flags['html-only']) process.exit(0);

try {
  const { renderPdf } = await import('./generate-pdf.mjs');
  const r = await renderPdf(`${outBase}.html`, `${outBase}.pdf`);
  console.log(`PDF:  ${r.outputPath} (${r.pageCount} page${r.pageCount === 1 ? '' : 's'}, ${(r.size / 1024).toFixed(0)} KB)`);
  if (r.pageCount !== 1) { console.error('The EPK must be one page. Shorten the bio or credits.'); process.exit(1); }
} catch (e) {
  console.error(`PDF not built: ${e.message}`);
  console.error('The HTML above is fine to share. For a PDF run: npx playwright install chromium');
  console.error('or set MUSIC_OPS_CHROME to your Chrome binary.');
  process.exit(1);
}
