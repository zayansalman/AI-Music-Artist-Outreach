#!/usr/bin/env node

/**
 * scan.mjs — Zero-token music portal scanner
 *
 * Reads portals.yml, hits public URLs, detects open-call signals,
 * and appends real opportunities to data/pipeline.md + data/scan-history.tsv.
 *
 * Handles (open-call signal detection):
 *   - festivals:         Festival homepages — submission window signals
 *   - label_demo_pages:  Label demo submission signals
 *   - grants:            Grant/residency open-call signals
 *   - sync:              Sync brief/open-call signals
 *
 * Skips (reference-only, used by /music-ops promo + /music-ops outreach):
 *   - festival_feeds, press, playlist_platforms, blog_targets,
 *     radio_and_mix_series, playlist_and_curator_engines, youtube_channels
 *
 * Skips (requires LLM):
 *   - search_queries → run /music-ops scan
 *
 * Zero Claude API tokens — HTTP + Playwright browser fallback + regex.
 *
 * Usage:
 *   node scan.mjs                        # scan all enabled categories
 *   node scan.mjs --dry-run              # preview without writing files
 *   node scan.mjs --portal "MUTEK"       # scan a single portal by name
 *   node scan.mjs --category grants      # scan a single category
 *   node scan.mjs --territory SE_ASIA    # filter by territory group
 *   node scan.mjs --no-browser           # HTTP-only, skip Playwright fallback
 */

import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync, renameSync } from 'fs';
import yaml from 'js-yaml';
const parseYaml = yaml.load;

// ── Config ──────────────────────────────────────────────────────────

import { ROOT } from './lib/tracker.mjs';
import { join } from 'path';
import { pathToFileURL } from 'url';

const PORTALS_PATH = join(ROOT, 'portals.yml');
const SCAN_HISTORY_PATH = join(ROOT, 'data/scan-history.tsv');
const PIPELINE_PATH = join(ROOT, 'data/pipeline.md');
const SUBMISSIONS_PATH = join(ROOT, 'data/submissions.md');

mkdirSync(join(ROOT, 'data'), { recursive: true });

const USER_AGENT = 'music-ops-scanner/2.0 (+https://github.com/zayansalman/AI-Music-Artist-Outreach)';
const MAX_BODY_BYTES = 2_000_000;

const FETCH_TIMEOUT_MS = 10_000;
const BROWSER_TIMEOUT_MS = 30_000;
const MAX_CONCURRENT_HOSTS = 8;
const INTRA_HOST_DELAY_MS = 2_000;

// ── Territory groups ────────────────────────────────────────────────

const TERRITORY_GROUPS = {
  SE_ASIA:    ['TH', 'SG', 'MY', 'ID', 'VN', 'PH', 'LK', 'MM', 'KH', 'LA'],
  SOUTH_ASIA: ['IN', 'BD', 'NP', 'PK', 'MV'],
  EU:         ['DE', 'UK', 'NL', 'ES', 'FR', 'IT', 'PL', 'RS', 'PT', 'BE', 'AT', 'CH', 'SE', 'NO', 'DK', 'FI', 'IE', 'CZ', 'HU', 'RO', 'HR', 'GR'],
  NA:         ['US', 'CA', 'MX'],
  GCC:        ['AE', 'SA', 'QA', 'BH', 'KW', 'OM'],
};

// ── Category dispatch ───────────────────────────────────────────────

const CATEGORY_ARCHETYPE = {
  festivals:        'festival',
  label_demo_pages: 'label',
  grants:           'grant',
  sync:             'sync',
};

const SKIPPED_CATEGORIES = [
  'festival_feeds', 'press', 'playlist_platforms', 'blog_targets',
  'radio_and_mix_series', 'playlist_and_curator_engines', 'youtube_channels',
];

// ── Fetch helpers ───────────────────────────────────────────────────

// Only public http(s) pages. portals.yml is yours, but a pasted entry should never
// be able to point the scanner at your own machine or network.
function assertPublicHttp(url) {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol)) throw new Error(`blocked scheme ${u.protocol}`);
  const h = u.hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h === '[::1]' || /^(127|10|0)\./.test(h) ||
      /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) {
    throw new Error('blocked private address');
  }
}

// robots.txt: be a polite guest. Cached per host. If robots.txt is missing or
// unreadable we carry on; if it says Disallow for this path, we skip the portal.
const robotsCache = new Map();
async function robotsAllows(url) {
  const u = new URL(url);
  if (!robotsCache.has(u.origin)) {
    robotsCache.set(u.origin, (async () => {
      try {
        const res = await fetch(`${u.origin}/robots.txt`, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(5000), redirect: 'follow' });
        if (!res.ok) return [];
        return parseRobots((await res.text()).slice(0, 200_000));
      } catch { return []; }
    })());
  }
  const rules = await robotsCache.get(u.origin);
  const path = u.pathname + u.search;
  let best = { len: -1, allow: true };
  for (const r of rules) {
    if (r.path && path.startsWith(r.path) && r.path.length > best.len) best = { len: r.path.length, allow: r.allow };
  }
  return best.allow;
}

export function parseRobots(text) {
  const rules = [];
  let applies = false, inGroup = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase(), val = m[2].trim();
    if (key === 'user-agent') {
      if (!inGroup) applies = false;
      inGroup = true;
      if (val === '*' || /music-ops/i.test(val)) applies = true;
    } else {
      inGroup = false;
      if (!applies) continue;
      if (key === 'disallow' && val) rules.push({ path: val.replace(/\*$/, ''), allow: false });
      if (key === 'allow' && val) rules.push({ path: val.replace(/\*$/, ''), allow: true });
    }
  }
  return rules;
}

async function readCapped(res) {
  const len = Number(res.headers.get('content-length') || 0);
  if (len > MAX_BODY_BYTES * 5) throw new Error('page too large');
  return (await res.text()).slice(0, MAX_BODY_BYTES);
}

async function fetchTextPlain(url) {
  assertPublicHttp(url);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await readCapped(res);
  } finally {
    clearTimeout(timer);
  }
}

// Browser fallback is for pages that need JavaScript to show their text. It identifies
// itself honestly and gives up at a captcha: music-ops never gets around bot checks.
async function fetchTextBrowser(url, browser) {
  assertPublicHttp(url);
  const context = await browser.newContext({ userAgent: USER_AGENT });
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: BROWSER_TIMEOUT_MS });
    const html = (await page.content()).slice(0, MAX_BODY_BYTES);
    if (html.length < 5000 && /Attention Required|You have been blocked|Please verify you are a human/i.test(html)) {
      throw new Error('blocked by captcha (skipped, not bypassed)');
    }
    return html;
  } finally {
    await page.close();
    await context.close();
  }
}

async function fetchText(url, browser) {
  if (!(await robotsAllows(url))) throw new Error('disallowed by robots.txt (skipped)');
  try {
    return await fetchTextPlain(url);
  } catch (httpErr) {
    if (!browser) throw httpErr;
    return await fetchTextBrowser(url, browser);
  }
}

// ── HTML → plain text ───────────────────────────────────────────────

function htmlToPlainText(html) {
  let text = html;
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ');
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
  text = text.replace(/<[^>]+>/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/\s+/g, ' ');
  return text.trim();
}

// ── Open-call signal detection ──────────────────────────────────────

const POSITIVE_SIGNALS = [
  /submissions?\s+open/i,
  /open\s+call/i,
  /now\s+accepting/i,
  /currently\s+accepting/i,
  /apply\s+now/i,
  /applications?\s+open/i,
  /call\s+for\s+(artists|submissions|proposals)/i,
  /accepting\s+demos/i,
  /demo\s+submissions?/i,
  /submit\s+your\s+(demo|music|track)/i,
  /deadline:?\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}[\/\-]\d{1,2})/i,
];

const NEGATIVE_SIGNALS = [
  /submissions?\s+closed/i,
  /applications?\s+closed/i,
  /deadline\s+(has\s+)?passed/i,
  /no\s+longer\s+accepting/i,
  /closed\s+for\s+(submissions|applications)/i,
  /currently\s+not\s+accepting/i,
];

function fetchOpenCallSignal(portal, html, _titleFilter, category) {
  const plainText = htmlToPlainText(html);

  let hasNegative = false;
  for (const neg of NEGATIVE_SIGNALS) {
    if (neg.test(plainText)) {
      hasNegative = true;
      break;
    }
  }

  let matchedSignal = null;
  for (const pos of POSITIVE_SIGNALS) {
    const m = plainText.match(pos);
    if (m) {
      matchedSignal = m[0].trim();
      break;
    }
  }

  if (matchedSignal && !hasNegative) {
    return [{
      url: portal.submission_url || portal.url,
      title: `${portal.name} — ${matchedSignal}`,
      source: portal.name,
      category,
      archetype: CATEGORY_ARCHETYPE[category],
      territory: portal.country || '',
    }];
  }

  return hasNegative ? { _closedSignal: true } : [];
}

// ── Dedup ───────────────────────────────────────────────────────────

// Same page, different spelling: strip fragment, tracking params, trailing slash, www.
export function urlKey(raw) {
  try {
    const u = new URL(raw);
    u.hash = '';
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|mc_)/i.test(k)) u.searchParams.delete(k);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    return `${host}${u.pathname.replace(/\/+$/, '')}${u.search}`;
  } catch { return raw; }
}

function loadSeenUrls() {
  const seen = new Set();

  if (existsSync(SCAN_HISTORY_PATH)) {
    const lines = readFileSync(SCAN_HISTORY_PATH, 'utf-8').split('\n');
    for (const line of lines.slice(1)) {
      const url = line.split('\t')[0];
      if (url) seen.add(urlKey(url));
    }
  }

  if (existsSync(PIPELINE_PATH)) {
    const text = readFileSync(PIPELINE_PATH, 'utf-8');
    for (const match of text.matchAll(/- \[[ x]\] (https?:\/\/\S+)/g)) {
      seen.add(urlKey(match[1]));
    }
  }

  if (existsSync(SUBMISSIONS_PATH)) {
    const text = readFileSync(SUBMISSIONS_PATH, 'utf-8');
    for (const match of text.matchAll(/https?:\/\/[^\s|)]+/g)) {
      seen.add(urlKey(match[0]));
    }
  }

  return seen;
}

// ── Pipeline writer ─────────────────────────────────────────────────

function appendToPipeline(offers) {
  if (offers.length === 0) return;

  let text = existsSync(PIPELINE_PATH) ? readFileSync(PIPELINE_PATH, 'utf-8') : '';

  const marker = text.includes('## Pendientes') ? '## Pendientes' : '## Pending';
  const idx = text.indexOf(marker);
  if (idx === -1) {
    const procIdx = text.search(/^## (Procesadas|Processed)/m);
    const insertAt = procIdx === -1 ? text.length : procIdx;
    const block = `\n${marker}\n\n` + offers.map(o =>
      `- [ ] ${o.url} | ${o.source} | ${o.title} | ${o.archetype} | ${o.territory}`
    ).join('\n') + '\n\n';
    text = text.slice(0, insertAt) + block + text.slice(insertAt);
  } else {
    const afterMarker = idx + marker.length;
    const nextSection = text.indexOf('\n## ', afterMarker);
    const insertAt = nextSection === -1 ? text.length : nextSection;

    const block = '\n' + offers.map(o =>
      `- [ ] ${o.url} | ${o.source} | ${o.title} | ${o.archetype} | ${o.territory}`
    ).join('\n') + '\n';
    text = text.slice(0, insertAt) + block + text.slice(insertAt);
  }

  const tmp = `${PIPELINE_PATH}.${process.pid}.tmp`;
  writeFileSync(tmp, text, 'utf-8');
  renameSync(tmp, PIPELINE_PATH);
}

function appendToScanHistory(offers, date) {
  const header = 'url\tfirst_seen\tportal_category\ttitle\tsource\tarchetype\tterritory\tstatus\n';
  if (!existsSync(SCAN_HISTORY_PATH) || readFileSync(SCAN_HISTORY_PATH, 'utf-8').length === 0) {
    writeFileSync(SCAN_HISTORY_PATH, header, 'utf-8');
  }

  const lines = offers.map(o =>
    `${o.url}\t${date}\t${o.category}\t${o.title}\t${o.source}\t${o.archetype}\t${o.territory}\tadded`
  ).join('\n') + '\n';

  appendFileSync(SCAN_HISTORY_PATH, lines, 'utf-8');
}

// ── Per-host rate-limited scheduler ─────────────────────────────────

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function rateLimitedFetch(tasks) {
  const hostGroups = new Map();
  for (const task of tasks) {
    let hostname;
    try {
      hostname = new URL(task.url).hostname;
    } catch {
      hostname = '__unknown__';
    }
    if (!hostGroups.has(hostname)) hostGroups.set(hostname, []);
    hostGroups.get(hostname).push(task);
  }

  const results = [];
  const hostEntries = [...hostGroups.entries()];

  async function processHost(hostTasks) {
    for (let i = 0; i < hostTasks.length; i++) {
      const result = await hostTasks[i].run();
      results.push(result);
      if (i < hostTasks.length - 1) {
        await sleep(INTRA_HOST_DELAY_MS);
      }
    }
  }

  let hostIdx = 0;
  async function nextHost() {
    while (true) {
      const idx = hostIdx++;
      if (idx >= hostEntries.length) break;
      const [, hostTasks] = hostEntries[idx];
      await processHost(hostTasks);
    }
  }

  const workers = Array.from(
    { length: Math.min(MAX_CONCURRENT_HOSTS, hostEntries.length) },
    () => nextHost()
  );
  await Promise.all(workers);

  return results;
}

// ── CLI arg parsing ─────────────────────────────────────────────────

function parseArgs(argv) {
  const args = argv.slice(2);
  const flags = { dryRun: false, portal: null, category: null, territory: null, noBrowser: false };
  const usage = 'Usage: node scan.mjs [--dry-run] [--no-browser] [--portal NAME] [--category NAME] [--territory CODE]';
  const needValue = (flag, v) => {
    if (!v || v.startsWith('--')) { console.error(`${flag} needs a value.\n${usage}`); process.exit(2); }
    return v;
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--dry-run': flags.dryRun = true; break;
      case '--no-browser': flags.noBrowser = true; break;
      case '--portal': flags.portal = needValue('--portal', args[++i]).toLowerCase(); break;
      case '--category': flags.category = needValue('--category', args[++i]).toLowerCase(); break;
      case '--territory': flags.territory = needValue('--territory', args[++i]).toUpperCase(); break;
      default: console.error(`Unknown argument: ${args[i]}\n${usage}`); process.exit(2);
    }
  }
  return flags;
}

function resolveTerritory(territory) {
  if (!territory) return null;
  if (TERRITORY_GROUPS[territory]) {
    return new Set(TERRITORY_GROUPS[territory]);
  }
  return new Set([territory]);
}

// ── Main ────────────────────────────────────────────────────────────

async function main() {
  const flags = parseArgs(process.argv);

  // 1. Read portals.yml
  if (!existsSync(PORTALS_PATH)) {
    console.error('Error: portals.yml not found. Run: node setup.mjs');
    process.exit(1);
  }

  const config = parseYaml(readFileSync(PORTALS_PATH, 'utf-8'));
  const territorySet = resolveTerritory(flags.territory);

  // 2. Build task list from scannable categories
  const scannableCategories = Object.keys(CATEGORY_ARCHETYPE);
  const categoriesToScan = flags.category
    ? scannableCategories.filter(c => c === flags.category)
    : scannableCategories;

  if (flags.category && categoriesToScan.length === 0) {
    console.error(`Error: unknown category "${flags.category}". Valid: ${scannableCategories.join(', ')}`);
    process.exit(1);
  }

  const scanTasks = [];
  const categoryPortalCounts = {};
  const skippedCategoryCounts = {};

  for (const cat of categoriesToScan) {
    const portals = config[cat] || [];
    categoryPortalCounts[cat] = 0;

    for (const portal of portals) {
      if (portal.enabled === false) continue;
      if (flags.portal && !portal.name?.toLowerCase().includes(flags.portal)) continue;
      if (territorySet && portal.country && !territorySet.has(portal.country.toUpperCase())) continue;

      categoryPortalCounts[cat]++;
      scanTasks.push({
        url: portal.url,
        portal,
        category: cat,
      });
    }
  }

  // Collect skipped category counts
  for (const cat of SKIPPED_CATEGORIES) {
    const portals = config[cat] || [];
    const count = Array.isArray(portals)
      ? portals.filter(p => typeof p === 'object' && p.enabled !== false).length
      : 0;
    if (count > 0) skippedCategoryCounts[cat] = count;
  }
  const searchQueries = config.search_queries || [];
  if (searchQueries.length > 0) {
    skippedCategoryCounts['search_queries'] = searchQueries.length;
  }

  const totalPortals = Object.values(categoryPortalCounts).reduce((a, b) => a + b, 0);
  console.log(`Scanning ${totalPortals} portals across ${categoriesToScan.length} categories`);
  if (flags.dryRun) console.log('(dry run — no files will be written)');

  // 3. Launch browser (unless --no-browser)
  let browser = null;
  if (!flags.noBrowser) {
    try {
      const { chromium } = await import('playwright');
      browser = await chromium.launch({ headless: true });
      console.log('Browser: Chromium headless (fallback for pages that need JavaScript)');
    } catch (err) {
      console.log(`Browser: unavailable (${err.message}) — HTTP-only mode`);
    }
  } else {
    console.log('Browser: disabled (--no-browser)');
  }
  console.log('');

  // 4. Load dedup
  const seenUrls = loadSeenUrls();

  // 5. Fetch all portals with per-host rate limiting
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const runnableTasks = scanTasks.map(t => ({
    url: t.url,
    run: async () => {
      try {
        const html = await fetchText(t.url, browser);
        const result = fetchOpenCallSignal(t.portal, html, null, t.category);
        return { portal: t.portal, category: t.category, result, error: null };
      } catch (err) {
        let msg = err.message;
        const netErr = msg.match(/net::(\S+)/);
        if (netErr) msg = netErr[1].replace('ERR_', '').replace(/_/g, ' ').toLowerCase();
        else if (msg.includes('Timeout')) msg = `timeout (${BROWSER_TIMEOUT_MS / 1000}s)`;
        else if (msg.length > 60) msg = msg.split('\n')[0].slice(0, 60);
        return { portal: t.portal, category: t.category, result: [], error: msg };
      }
    },
  }));
  const fetchResults = await rateLimitedFetch(runnableTasks);

  // 6. Close browser
  if (browser) await browser.close();

  // 7. Process results
  let totalFound = 0;
  let totalDupes = 0;
  let totalClosed = 0;
  const newOffers = [];
  const errors = [];
  const categoryBreakdown = {};

  for (const { portal, category, result, error } of fetchResults) {
    if (error) {
      errors.push({ name: portal.name, error });
      continue;
    }

    if (result && result._closedSignal) {
      totalClosed++;
      continue;
    }

    const opportunities = Array.isArray(result) ? result : [];
    totalFound += opportunities.length;

    if (!categoryBreakdown[category]) categoryBreakdown[category] = 0;

    for (const opp of opportunities) {
      if (seenUrls.has(urlKey(opp.url))) {
        totalDupes++;
        continue;
      }
      seenUrls.add(urlKey(opp.url));
      categoryBreakdown[category]++;
      newOffers.push(opp);
    }
  }

  // 8. Write results
  if (!flags.dryRun && newOffers.length > 0) {
    appendToPipeline(newOffers);
    appendToScanHistory(newOffers, date);
  }

  // 9. Print summary
  const portalsReached = fetchResults.length - errors.length;
  console.log(`\n${'─'.repeat(40)}`);
  console.log(`Portal Scan — ${date}`);
  console.log(`${'─'.repeat(40)}`);
  console.log(`Categories scanned:    ${categoriesToScan.length} (${categoriesToScan.join(', ')})`);
  console.log(`Portals reached:       ${portalsReached} / ${totalPortals}${errors.length > 0 ? ` (${errors.length} errors)` : ''}`);
  console.log(`Opportunities found:   ${totalFound}`);

  const signalCount = Object.values(categoryBreakdown).reduce((a, b) => a + b, 0);
  if (signalCount > 0) console.log(`  • open-call signals:       ${signalCount}`);
  if (totalClosed > 0) console.log(`Confirmed closed:      ${totalClosed}`);
  console.log(`Already tracked:       ${totalDupes} (dedup)`);
  console.log(`New added to pipeline: ${newOffers.length}`);

  if (Object.keys(skippedCategoryCounts).length > 0) {
    console.log(`\nSkipped categories:`);
    const refCats = Object.entries(skippedCategoryCounts).filter(([k]) => k !== 'search_queries');
    if (refCats.length > 0) {
      console.log(`  • ${refCats.map(([k, v]) => `${k} (${v})`).join(', ')}`);
      console.log(`    → reference data for /music-ops promo + /music-ops outreach`);
    }
    if (skippedCategoryCounts['search_queries']) {
      console.log(`  • search_queries (${skippedCategoryCounts['search_queries']}) → run /music-ops scan for WebSearch coverage`);
    }
  }

  if (errors.length > 0) {
    console.log(`\nErrors:`);
    for (const e of errors) {
      console.log(`  ✗ ${e.name}: ${e.error}`);
    }
  }

  if (newOffers.length > 0) {
    console.log('\nNew opportunities:');
    for (const o of newOffers) {
      console.log(`  + ${o.source} | ${o.title} | ${o.archetype} | ${o.territory}`);
    }
    if (flags.dryRun) {
      console.log('\n(dry run — run without --dry-run to save results)');
    } else {
      console.log(`\nResults saved to ${PIPELINE_PATH} and ${SCAN_HISTORY_PATH}`);
    }
  }

  console.log(`\n→ Run /music-ops pipeline to evaluate new offers.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(err => {
    console.error('Fatal:', err.message);
    process.exit(1);
  });
}
