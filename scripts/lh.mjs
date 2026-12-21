// Lighthouse via Node API (no shell quoting issues on Windows), using Playwright's Chromium.
// Usage: node scripts/lh.mjs <url> [<url> ...] [--desktop]
// Each URL is measured 3 times (--runs=N to change); scores and metrics are the medians, compared with the thresholds.
// Prints scores, key metrics and top failed audits per URL.
// Exit 1 if any run failed or a score is below qa.config.json "lighthouseMin" (defaults P90 A95 BP90 SEO90).
// Final checks must target the production build (scripts/gate.mjs --final does this).
import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const urls = args.filter(a => !a.startsWith('--'));
const desktop = args.includes('--desktop');
const RUNS = Math.max(1, Number(args.find(a => a.startsWith('--runs='))?.slice(7)) || 3);
const median = xs => [...xs].sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)];
if (!urls.length) { console.error('Usage: node scripts/lh.mjs <url> [<url> ...] [--desktop]'); process.exit(1); }
mkdirSync('.qa', { recursive: true });
const MIN = { performance: 90, accessibility: 95, 'best-practices': 90, seo: 90,
  ...(existsSync('qa.config.json') ? JSON.parse(readFileSync('qa.config.json', 'utf8')).lighthouseMin : {}) };

// Single audits left out on purpose (e.g. is-crawlable on a noindex demo); every other audit and the thresholds stay.
const SKIP = (existsSync('qa.config.json') && JSON.parse(readFileSync('qa.config.json', 'utf8')).lighthouseSkipAudits) || [];
if (SKIP.length) console.log(`Lighthouse audits skipped by qa.config.json: ${SKIP.join(', ')}`);

let failed = 0;
let chrome;
try {
  chrome = await chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
} catch (e) {
  console.log(`LIGHTHOUSE ERROR: could not launch Chromium (${e.message}). Run: npx playwright install chromium`);
  process.exit(1);
}

try {
  for (const url of urls) {
    try {
      const flags = { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'], ...(SKIP.length ? { skipAudits: SKIP } : {}) };
      const name = (new URL(url).pathname.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home') + (desktop ? '-desktop' : '');
      const reports = [];
      for (let i = 0; i < RUNS; i++) {
        const res = await lighthouse(url, flags, desktop ? desktopConfig : undefined);
        if (!res?.lhr) throw new Error('no result');
        if (res.lhr.runtimeError) throw new Error(`${res.lhr.runtimeError.code} – ${res.lhr.runtimeError.message}`);
        if (typeof res.lhr.categories.performance?.score !== 'number') throw new Error('no performance score');
        reports.push(res);
      }
      const scores = k => reports.map(r => r.lhr.categories[k]?.score).filter(x => typeof x === 'number');
      const med = k => scores(k).length === RUNS ? Math.round(median(scores(k)) * 100) : null; // a missing score never counts as a pass
      const perf = median(scores('performance'));
      const mid = reports.find(r => r.lhr.categories.performance.score === perf); // saved report = the median performance run
      writeFileSync(`.qa/lh-${name}.json`, mid.report);
      const lhr = mid.lhr, a = lhr.audits;
      const s = k => med(k) ?? '–';
      const num = k => median(reports.map(r => r.lhr.audits[k]?.numericValue ?? Infinity));
      console.log(`${url} [${desktop ? 'desktop' : 'mobile'}, median of ${RUNS}]: P${s('performance')} (${scores('performance').map(x => Math.round(x * 100)).join('/')}) A${s('accessibility')} BP${s('best-practices')} SEO${s('seo')} | LCP ${(num('largest-contentful-paint') / 1000).toFixed(1)} s CLS ${num('cumulative-layout-shift').toFixed(3)} TBT ${Math.round(num('total-blocking-time'))} ms`);
      const low = Object.entries(MIN).filter(([k, m]) => med(k) === null || med(k) < m).map(([k, m]) => `${k} ${s(k)}<${m}`);
      if (low.length) { console.log(`  BELOW THRESHOLD: ${low.join(', ')}`); failed++; }
      if (lhr.runWarnings?.length) console.log(`  warnings: ${lhr.runWarnings.slice(0, 2).join(' ; ')}`);
      const top = Object.values(a)
        .filter(x => x.score !== null && x.score < 0.9 && ['binary', 'numeric', 'metricSavings'].includes(x.scoreDisplayMode))
        .sort((x, y) => x.score - y.score).slice(0, 8)
        .map(x => `  - ${x.title}${x.displayValue ? ` (${x.displayValue})` : ''}`);
      if (top.length) console.log(top.join('\n'));
    } catch (e) {
      console.log(`${url}: LIGHTHOUSE ERROR – ${e.message.split('\n')[0]} (is the dev server running?)`);
      failed++;
    }
  }
} finally {
  await chrome.kill();
}
process.exit(failed ? 1 : 0);
