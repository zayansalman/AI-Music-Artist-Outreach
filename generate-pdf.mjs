#!/usr/bin/env node

/**
 * generate-pdf.mjs — HTML → PDF via Playwright
 *
 * Usage:
 *   node generate-pdf.mjs <input.html> <output.pdf> [--format=letter|a4]
 *
 * Needs Playwright's chromium (npx playwright install chromium).
 * build-epk.mjs calls this for you; use it directly only for your own HTML.
 */

import { resolve, dirname, join } from 'path';
import { readFile, writeFile, rename } from 'fs/promises';
import { mkdirSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const RENDER_TIMEOUT_MS = 60_000;

/**
 * Normalize text for plain-text compatibility by converting problematic Unicode.
 *
 * Some mail clients, parsers and legacy systems often fail on em-dashes, smart quotes,
 * zero-width characters, and non-breaking spaces. These cause mojibake,
 * parsing errors, or display issues.
 *
 * Only touches body text — preserves CSS, JS, tag attributes, and URLs.
 * Returns { html, replacements } so the caller can log what was changed.
 */
function normalizeTextForATS(html) {
  const replacements = {};
  const bump = (key, n) => { replacements[key] = (replacements[key] || 0) + n; };

  const masks = [];
  const masked = html.replace(
    /<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (match) => {
      const token = `\u0000MASK${masks.length}\u0000`;
      masks.push(match);
      return token;
    }
  );

  let out = '';
  let i = 0;
  while (i < masked.length) {
    const lt = masked.indexOf('<', i);
    if (lt === -1) { out += sanitizeText(masked.slice(i)); break; }
    out += sanitizeText(masked.slice(i, lt));
    const gt = masked.indexOf('>', lt);
    if (gt === -1) { out += masked.slice(lt); break; }
    out += masked.slice(lt, gt + 1);
    i = gt + 1;
  }

  const restored = out.replace(/\u0000MASK(\d+)\u0000/g, (_, n) => masks[Number(n)]);
  return { html: restored, replacements };

  function sanitizeText(text) {
    if (!text) return text;
    let t = text;
    t = t.replace(/\u2014/g, () => { bump('em-dash', 1); return '-'; });
    t = t.replace(/\u2013/g, () => { bump('en-dash', 1); return '-'; });
    t = t.replace(/[\u201C\u201D\u201E\u201F]/g, () => { bump('smart-double-quote', 1); return '"'; });
    t = t.replace(/[\u2018\u2019\u201A\u201B]/g, () => { bump('smart-single-quote', 1); return "'"; });
    t = t.replace(/\u2026/g, () => { bump('ellipsis', 1); return '...'; });
    t = t.replace(/[\u200B\u200C\u200D\u2060\uFEFF]/g, () => { bump('zero-width', 1); return ''; });
    t = t.replace(/\u00A0/g, () => { bump('nbsp', 1); return ' '; });
    return t;
  }
}

/** Render an HTML file to PDF. Throws on failure. */
export async function renderPdf(inputPath, outputPath, format = 'a4') {
  inputPath = resolve(inputPath);
  outputPath = resolve(outputPath);
  if (!['a4', 'letter'].includes(format)) throw new Error(`Invalid format "${format}". Use: a4, letter`);
  mkdirSync(dirname(outputPath), { recursive: true });

  let html = await readFile(inputPath, 'utf-8');

  // Fonts live in the repo, not next to the HTML: point ./fonts/ at them as file:// URLs.
  const fontsUrl = pathToFileURL(join(__dirname, 'fonts')).href;
  html = html.replace(/url\((['"]?)\.\.?\/fonts\//g, (_, q) => `url(${q || "'"}${fontsUrl}/`);

  const normalized = normalizeTextForATS(html);
  html = normalized.html;
  const total = Object.values(normalized.replacements).reduce((a, b) => a + b, 0);
  if (total > 0) {
    console.log(`Text cleanup: ${total} replacements (${Object.entries(normalized.replacements).map(([k, v]) => `${k}=${v}`).join(', ')})`);
  }

  const { chromium } = await import('playwright');
  // No Playwright chromium? Point MUSIC_OPS_CHROME at any Chrome or Chromium binary.
  const executablePath = process.env.MUSIC_OPS_CHROME || undefined;
  const browser = await chromium.launch({ headless: true, executablePath });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(RENDER_TIMEOUT_MS);
    await page.setContent(html, { waitUntil: 'networkidle', timeout: RENDER_TIMEOUT_MS });
    await page.evaluate(() => document.fonts.ready);
    const pdfBuffer = await page.pdf({
      format,
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
      preferCSSPageSize: true,
    });
    // Write to a temp file first so a crash never leaves a half-written PDF.
    const tmp = `${outputPath}.${process.pid}.tmp`;
    await writeFile(tmp, pdfBuffer);
    await rename(tmp, outputPath);
    const pages = (pdfBuffer.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    return { outputPath, pageCount: pages, size: pdfBuffer.length };
  } finally {
    await browser.close();
  }
}

async function cli() {
  const usage = 'Usage: node generate-pdf.mjs <input.html> <output.pdf> [--format=a4|letter]';
  const paths = [];
  let format = 'a4';
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--format=')) {
      format = arg.slice('--format='.length).toLowerCase();
      if (!format) { console.error(`--format needs a value.\n${usage}`); process.exit(2); }
    } else if (arg.startsWith('--')) {
      console.error(`Unknown argument: ${arg}\n${usage}`); process.exit(2);
    } else paths.push(arg);
  }
  if (paths.length !== 2) { console.error(usage); process.exit(2); }

  const r = await renderPdf(paths[0], paths[1], format);
  console.log(`PDF: ${r.outputPath}`);
  console.log(`Pages: ${r.pageCount}, size: ${(r.size / 1024).toFixed(1)} KB`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  cli().catch((err) => { console.error('PDF generation failed:', err.message); process.exit(1); });
}
