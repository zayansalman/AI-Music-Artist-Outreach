/**
 * lib/tracker.mjs -- shared helpers for data/submissions.md
 *
 * One place that knows the tracker layout, the canonical statuses and
 * archetypes, and how to write the file safely. The tracker scripts
 * (merge, dedup, normalize, verify, followup, patterns) all use this.
 *
 * Safety rules carried over from upstream career-ops 2.0:
 *   - writes are atomic (temp file + rename) and keep a .bak copy
 *   - symlinked tracker files are refused
 *   - CRLF files are read and written back as CRLF
 *   - scripts refuse arguments they do not know
 */

import {
  readFileSync, writeFileSync, renameSync, copyFileSync,
  existsSync, lstatSync, mkdirSync,
} from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

// MUSIC_OPS_ROOT lets the tests (and curious people) point the scripts at another folder.
// CODE_ROOT is the repo (scripts, templates, fonts). ROOT is where your data lives.
export const CODE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = process.env.MUSIC_OPS_ROOT ? resolve(process.env.MUSIC_OPS_ROOT) : CODE_ROOT;
export const TRACKER_PATH = join(ROOT, 'data', 'submissions.md');
export const FOLLOWUPS_PATH = join(ROOT, 'data', 'follow-ups.md');
export const REPORTS_DIR = join(ROOT, 'reports');

export const HEADER = ['#', 'Logged', 'Archetype', 'Target', 'Territory', 'Score', 'Status', 'Sent', 'Report', 'Notes'];

// --- Canonical vocab (keep in sync with templates/states.yml) ------------

export const STATUSES = [
  'Evaluated', 'Skipped', 'Drafted', 'Ready to send', 'Sent', 'Awaiting response',
  'Follow-up due', 'Follow-up sent', 'In conversation', 'Offer received',
  'Negotiating', 'Booked', 'Signed', 'Released', 'Featured',
  'Declined (them)', 'Declined (me)', 'Ghosted', 'Expired', 'Archived',
];

// Higher = further along. Used when dedup has to keep one of two rows.
export const STATUS_RANK = {
  'Skipped': 0, 'Expired': 0, 'Archived': 0,
  'Declined (me)': 1, 'Declined (them)': 1, 'Ghosted': 1,
  'Evaluated': 2, 'Drafted': 3, 'Ready to send': 4,
  'Sent': 5, 'Awaiting response': 5, 'Follow-up due': 5, 'Follow-up sent': 5,
  'In conversation': 6, 'Offer received': 7, 'Negotiating': 8,
  'Booked': 9, 'Signed': 9, 'Released': 9, 'Featured': 9,
};

// Statuses where the artist is waiting on someone else (drives follow-up cadence).
export const WAITING_STATUSES = new Set(['Sent', 'Awaiting response', 'Follow-up due', 'Follow-up sent']);
export const WIN_STATUSES = new Set(['Booked', 'Signed', 'Released', 'Featured']);
export const POSITIVE_STATUSES = new Set(['In conversation', 'Offer received', 'Negotiating', ...WIN_STATUSES]);

const STATUS_ALIASES = {
  'new': 'Evaluated', 'scored': 'Evaluated', 'evaluated': 'Evaluated',
  'skip': 'Skipped', 'skipped': 'Skipped', 'pass': 'Skipped',
  'draft': 'Drafted', 'drafted': 'Drafted',
  'ready': 'Ready to send', 'ready to send': 'Ready to send',
  'sent': 'Sent', 'outreach sent': 'Sent', 'pitched': 'Sent', 'applied': 'Sent', 'submitted': 'Sent',
  'awaiting': 'Awaiting response', 'awaiting response': 'Awaiting response', 'waiting': 'Awaiting response',
  'follow-up due': 'Follow-up due', 'followup due': 'Follow-up due', 'follow up due': 'Follow-up due',
  'follow-up sent': 'Follow-up sent', 'followed up': 'Follow-up sent',
  'in conversation': 'In conversation', 'replied': 'In conversation', 'responded': 'In conversation',
  'in talks': 'In conversation', 'interested': 'In conversation',
  'offer': 'Offer received', 'offer received': 'Offer received',
  'negotiating': 'Negotiating', 'negotiation': 'Negotiating',
  'booked': 'Booked', 'confirmed': 'Booked',
  'signed': 'Signed', 'released': 'Released', 'live': 'Released', 'featured': 'Featured',
  'declined': 'Declined (them)', 'declined (them)': 'Declined (them)', 'declined (by them)': 'Declined (them)',
  'rejected': 'Declined (them)', 'turned down': 'Declined (them)',
  'declined (me)': 'Declined (me)', 'declined (by me)': 'Declined (me)', 'withdrawn': 'Declined (me)',
  'ghosted': 'Ghosted', 'no reply': 'Ghosted', 'closed': 'Ghosted',
  'expired': 'Expired', 'deadline passed': 'Expired',
  'archived': 'Archived', 'discarded': 'Skipped',
};

export const ARCHETYPES = [
  'Festival', 'Club / Residency', 'Label Release', 'Promo / Streams',
  'Press / Interview', 'Grant / Residency / Fellowship', 'Sync / Licensing', 'Brand / Commercial', 'Management',
];

const ARCHETYPE_ALIASES = {
  'festival': 'Festival',
  'club': 'Club / Residency', 'residency': 'Club / Residency', 'club / residency': 'Club / Residency', 'gig': 'Club / Residency',
  'label': 'Label Release', 'label release': 'Label Release', 'demo': 'Label Release',
  'promo': 'Promo / Streams', 'streams': 'Promo / Streams', 'promo / streams': 'Promo / Streams',
  'playlist': 'Promo / Streams', 'radio': 'Promo / Streams', 'blog': 'Promo / Streams',
  'press / radio / playlist': 'Promo / Streams', 'dj': 'Promo / Streams', 'curator': 'Promo / Streams',
  'press': 'Press / Interview', 'interview': 'Press / Interview', 'press / interview': 'Press / Interview',
  'podcast': 'Press / Interview',
  'grant': 'Grant / Residency / Fellowship', 'fellowship': 'Grant / Residency / Fellowship',
  'grant / residency / fellowship': 'Grant / Residency / Fellowship',
  'sync': 'Sync / Licensing', 'sync / licensing': 'Sync / Licensing', 'licensing': 'Sync / Licensing',
  'brand': 'Brand / Commercial', 'brand / commercial': 'Brand / Commercial', 'commercial': 'Brand / Commercial',
  'management': 'Management',
};

export function normalizeStatus(raw) {
  const s = String(raw ?? '').replace(/\*\*/g, '').replace(/\d{4}-\d{2}-\d{2}/g, '').replace(/\s+/g, ' ').trim();
  if (!s) return null;
  const direct = STATUSES.find((c) => c.toLowerCase() === s.toLowerCase());
  if (direct) return direct;
  return STATUS_ALIASES[s.toLowerCase()] ?? null;
}

export function normalizeArchetype(raw) {
  const s = String(raw ?? '').replace(/\*\*/g, '').trim();
  if (!s) return null;
  const direct = ARCHETYPES.find((c) => c.toLowerCase() === s.toLowerCase());
  if (direct) return direct;
  return ARCHETYPE_ALIASES[s.toLowerCase()] ?? null;
}

/** Lowercase, drop punctuation and company-style suffixes so "Boiler Room Ltd." == "boiler room". */
export function normalizeTarget(name) {
  return String(name ?? '').toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\b(ltd|limited|llc|inc|gmbh|records|recordings|music|festival|fest|presents|the)\b/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseScore(s) {
  const m = String(s ?? '').replace(/\*\*/g, '').match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : null;
}

export const isIsoDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s ?? '').trim()) &&
  !Number.isNaN(Date.parse(s));

// --- CLI hygiene ---------------------------------------------------------

/** Refuse any argument that is not in `allowed` (flags only, no positional args). */
export function parseFlags(argv, allowed, usage = '') {
  const flags = {};
  for (const arg of argv) {
    const [name, value] = arg.split('=');
    if (!allowed.includes(name)) {
      console.error(`Unknown argument: ${arg}${usage ? `\n${usage}` : ''}`);
      process.exit(2);
    }
    flags[name.replace(/^--/, '')] = value ?? true;
  }
  return flags;
}

// --- Table parsing -------------------------------------------------------

const COLUMN_ALIASES = {
  num: ['#', 'no', 'num', 'id'],
  date: ['logged', 'date'],
  archetype: ['archetype', 'type'],
  target: ['target', 'org', 'org / festival / label', 'organisation', 'festival', 'venue'],
  territory: ['territory', 'city', 'region', 'country'],
  score: ['score'],
  status: ['status', 'decision'],
  sent: ['sent', 'sent on', 'date sent'],
  report: ['report'],
  notes: ['notes', 'next action'],
};

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  return s.split(/(?<!\\)\|/).map((c) => c.trim());
}

const joinRow = (cells) => '| ' + cells.join(' | ') + ' |';

export function refuseSymlink(path) {
  if (existsSync(path) && lstatSync(path).isSymbolicLink()) {
    console.error(`Refusing to touch a symlink: ${path}`);
    process.exit(2);
  }
}

/** Read the tracker into a header-aware structure. Returns null if the file does not exist. */
export function readTracker(path = TRACKER_PATH) {
  if (!existsSync(path)) return null;
  refuseSymlink(path);
  const text = readFileSync(path, 'utf-8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  return parseTracker(lines, eol, path);
}

export function parseTracker(lines, eol = '\n', path = TRACKER_PATH) {
  let headerIdx = -1;
  for (let i = 0; i < lines.length - 1; i++) {
    if (lines[i].trim().startsWith('|') && /^\|?\s*:?-{2,}/.test(lines[i + 1].trim())) { headerIdx = i; break; }
  }
  const t = { path, eol, lines, headerIdx, sepIdx: headerIdx + 1, headers: [], cols: {}, rows: [] };
  if (headerIdx === -1) return t;
  t.headers = splitRow(lines[headerIdx]);
  const lower = t.headers.map((h) => h.toLowerCase());
  for (const [key, names] of Object.entries(COLUMN_ALIASES)) {
    const idx = lower.findIndex((h) => names.includes(h));
    if (idx !== -1) t.cols[key] = idx;
  }
  for (let i = t.sepIdx + 1; i < lines.length; i++) {
    if (!lines[i].trim().startsWith('|')) continue;
    const cells = splitRow(lines[i]);
    while (cells.length < t.headers.length) cells.push('');
    t.rows.push({ lineIdx: i, cells });
  }
  return t;
}

export const get = (t, row, key) => (t.cols[key] === undefined ? '' : (row.cells[t.cols[key]] ?? ''));
export function set(t, row, key, value) {
  if (t.cols[key] === undefined) return false;
  row.cells[t.cols[key]] = String(value).replace(/(?<!\\)\|/g, '\\|');
  return true;
}
export const renderRow = (row) => joinRow(row.cells);

/** Rebuild the file text from the (possibly edited) rows. Rows flagged `deleted` are dropped. */
export function serialize(t) {
  const out = t.lines.slice();
  const drop = new Set();
  for (const row of t.rows) {
    if (row.deleted) drop.add(row.lineIdx);
    else out[row.lineIdx] = renderRow(row);
  }
  return out.filter((_, i) => !drop.has(i)).join(t.eol);
}

export function newTrackerText() {
  return `# Submissions\n\n${joinRow(HEADER)}\n${joinRow(HEADER.map(() => '---'))}\n`;
}

export function nextNumber(t) {
  let max = 0;
  for (const r of t.rows) max = Math.max(max, parseInt(get(t, r, 'num'), 10) || 0);
  return max + 1;
}

// --- Safe writing --------------------------------------------------------

export function writeAtomic(path, text, { backup = true } = {}) {
  refuseSymlink(path);
  mkdirSync(dirname(path), { recursive: true });
  if (backup && existsSync(path)) copyFileSync(path, path + '.bak');
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, path);
}
