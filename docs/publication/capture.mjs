// Screenshot + console capture of dist/ served by a local static server at two base URLs:
//   A: dist/ at the origin root   (stands in for a subdomain host such as modelhub.imd.site)
//   B: dist/ under /ipfs/<CID>/    (stands in for an IPFS path gateway)
// Usage: node docs/publication/capture.mjs <outDir> [rootBaseUrl gatewayBaseUrl]
//   With no base URLs it serves dist/ locally on 127.0.0.1:4801 (root) and :4802 (/ipfs/<CID>/).
//   After publication pass the live URLs, e.g.
//   node docs/publication/capture.mjs out https://modelhub.imd.site/ https://<gateway>/ipfs/<CID>/
// Playwright is not a site dependency: set IMD_PLAYWRIGHT to a playwright module path, or have it resolvable.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';

import { fileURLToPath } from 'node:url';
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const [outDir, liveRoot, liveGateway] = process.argv.slice(2);
if (!outDir) { console.error('usage: node docs/publication/capture.mjs <outDir> [rootBaseUrl gatewayBaseUrl]'); process.exit(2); }
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.IMD_PLAYWRIGHT || 'playwright');
const CID = 'bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq';
const MODEL = '0x60b4db8204edba600219df0d07243a9edca6b897717d8c58a498263a15c878ee';
const MODEL_SLUG = 'archive/huggingfacetb/smollm2-135m-instruct'; // the slug Sepolia returns for MODEL
const dist = join(root, 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
mkdirSync(outDir, { recursive: true });

function serve(port, prefix) {
  const srv = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!p.startsWith(prefix)) { res.writeHead(404); return res.end('not found'); }
    let rel = normalize(p.slice(prefix.length) || 'index.html');
    if (rel.startsWith('..')) { res.writeHead(400); return res.end(); }
    let f = join(dist, rel);
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  return new Promise((r) => srv.listen(port, '127.0.0.1', () => r(srv)));
}

const sha = (b) => createHash('sha256').update(b).digest('hex');
const manifest = JSON.parse(readFileSync(join(root, 'release/manifest.json'), 'utf8'));

async function checkServed(base) {
  const out = [];
  for (const f of manifest.files) {
    const rel = f.path.slice('dist/'.length);
    const url = base + (rel === 'index.html' ? '' : rel);
    const r = await fetch(url);
    const b = Buffer.from(await r.arrayBuffer());
    out.push({ url, status: r.status, size: b.length, sha256: sha(b), matches: r.status === 200 && sha(b) === f.sha256 && b.length === f.size });
  }
  return out;
}

const live = Boolean(liveRoot && liveGateway);
const servers = live ? [] : [await serve(4801, '/'), await serve(4802, `/ipfs/${CID}/`)];
const bases = live ? [
  { id: 'root', label: 'published origin-root base', url: liveRoot },
  { id: 'gateway', label: 'published gateway subpath base', url: liveGateway },
] : [
  { id: 'root', label: 'origin-root base (local stand-in for the imd.site subdomain)', url: 'http://127.0.0.1:4801/' },
  { id: 'gateway', label: 'gateway subpath base (local stand-in for /ipfs/<CID>/)', url: `http://127.0.0.1:4802/ipfs/${CID}/` },
];
const viewports = [{ width: 1280, height: 800 }, { width: 390, height: 844 }];
const report = { started: new Date().toISOString(), browser: null, served: {}, runs: [] };

const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY || 'http://localhost:3128', bypass: '127.0.0.1,localhost' } });
report.browser = `chromium ${browser.version()}`;
for (const base of bases) {
  report.served[base.id] = await checkServed(base.url);
  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const run = { base: base.id, baseLabel: base.label, viewport: vp, consoleErrors: [], consoleWarnings: [], pageErrors: [], failedRequests: [], httpErrors: [], shots: [] };
    page.on('console', (m) => { if (m.type() === 'error') run.consoleErrors.push(m.text()); if (m.type() === 'warning') run.consoleWarnings.push(m.text()); });
    page.on('pageerror', (e) => run.pageErrors.push(String(e)));
    page.on('requestfailed', (r) => run.failedRequests.push(`${r.method()} ${r.url()} ${r.failure()?.errorText}`));
    page.on('response', (r) => { if (r.status() >= 400) run.httpErrors.push(`${r.status()} ${r.url()}`); });
    const shot = async (name, url, ok, note) => {
      const file = `${base.id}-${vp.width}-${name}.png`;
      await page.screenshot({ path: join(outDir, file) });
      run.shots.push({ name, file, url, viewport: `${vp.width}x${vp.height}`, capturedAt: new Date().toISOString(), loaded: ok, note });
    };
    // 1. explorer
    const u1 = base.url + '#/';
    await page.goto(u1, { waitUntil: 'load' });
    let ok = true, note = '';
    try {
      await page.waitForSelector('a[href*="#/model/0x"]', { timeout: 90000 });
      const n = await page.locator('a[href*="#/model/0x"]').count();
      const texts = await page.locator('a[href*="#/model/0x"]').allInnerTexts();
      note = `${n} model links rendered: ${texts.map((t) => t.trim().split('\n')[0]).join('; ')}`;
      await page.locator('a[href*="#/model/0x"]').first().scrollIntoViewIfNeeded();
      // At 390 wide the first row starts below the first screen, so the shot is scrolled to it;
      // the note records where the row was at scrollY 0 and how far the shot is scrolled.
      const firstTop = await page.evaluate(() => { window.scrollTo(0, 0); return Math.round(document.querySelector('a[href*="#/model/0x"]').getBoundingClientRect().top); });
      await page.evaluate(() => { const a = document.querySelector('a[href*="#/model/0x"]'); a && window.scrollBy(0, a.getBoundingClientRect().top - 120); });
      note += ` | first model link top at scrollY 0: ${firstTop}px (viewport height ${vp.height}) | shot scrollY: ${await page.evaluate(() => Math.round(window.scrollY))}`;
    } catch (e) { ok = false; note = 'no model links: ' + e.message.split('\n')[0]; }
    await page.waitForTimeout(1500);
    await shot('explorer', u1, ok, note);
    // 2. model card
    const u2 = base.url + `#/model/${MODEL}`;
    await page.goto(u2, { waitUntil: 'load' });
    ok = true; note = '';
    try {
      // Wait for this model's own card heading (not any h1) and the card's section navigation
      // (<nav aria-label="Model sections">: Model card / Files / Reputation), then bring both into
      // the viewport. The hash-only navigation keeps the explorer's scroll position, so start at 0.
      const heading = page.locator('h1', { hasText: MODEL_SLUG });
      await heading.first().waitFor({ state: 'visible', timeout: 90000 });
      const sections = page.getByRole('navigation', { name: 'Model sections' });
      await sections.waitFor({ state: 'visible', timeout: 90000 });
      await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
      await page.evaluate((slug) => {
        window.scrollTo(0, 0);
        const h = [...document.querySelectorAll('h1')].find((e) => e.textContent.includes(slug));
        const n = document.querySelector('nav[aria-label="Model sections"]');
        const top = Math.min(h.getBoundingClientRect().top, n.getBoundingClientRect().top);
        const bottom = Math.max(h.getBoundingClientRect().bottom, n.getBoundingClientRect().bottom);
        if (bottom > window.innerHeight - 8) window.scrollBy(0, Math.min(top - 8, bottom - window.innerHeight + 8));
      }, MODEL_SLUG);
      await page.waitForTimeout(1500);
      const inView = await page.evaluate((slug) => {
        const vh = window.innerHeight, vw = window.innerWidth;
        const h = [...document.querySelectorAll('h1')].find((e) => e.textContent.includes(slug));
        const n = document.querySelector('nav[aria-label="Model sections"]');
        const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), inside: r.top >= 0 && r.bottom <= vh && r.left >= 0 && r.right <= vw && r.height > 0 }; };
        return { heading: box(h), sections: box(n), scrollY: Math.round(window.scrollY), current: n?.querySelector('[aria-current]')?.textContent ?? null };
      }, MODEL_SLUG);
      ok = Boolean(inView.heading?.inside && inView.sections?.inside);
      note = `h1: ${(await heading.first().innerText()).slice(0, 120)} | sections: ${(await sections.getByRole('link').allInnerTexts()).join(', ')} (current: ${inView.current})`
        + ` | in viewport: heading ${JSON.stringify(inView.heading)}, sections nav ${JSON.stringify(inView.sections)}, scrollY ${inView.scrollY}`;
      if (!ok) note = 'heading or section navigation outside the viewport: ' + note;
    } catch (e) { ok = false; note = 'card not visible: ' + e.message.split('\n')[0]; }
    await shot('model-card', page.url(), ok, note);
    // 3. Files tab, opened by clicking the tab
    ok = true; note = '';
    try {
      const tab = page.getByRole('tab', { name: /files/i });
      if (await tab.count()) await tab.first().click(); else await page.getByRole('link', { name: /files/i }).first().click();
      const v = page.getByText('Manifest verified', { exact: false });
      await v.first().waitFor({ timeout: 120000 });
      await v.first().scrollIntoViewIfNeeded();
      note = 'Manifest verified visible: ' + (await v.first().isVisible());
    } catch (e) { ok = false; note = 'Manifest verified not shown: ' + e.message.split('\n')[0]; }
    await page.waitForTimeout(1000);
    await shot('files', page.url(), ok, note);
    // horizontal overflow check
    run.horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    report.runs.push(run);
    await ctx.close();
  }
}
await browser.close();
servers.forEach((s) => s.close());
report.finished = new Date().toISOString();
writeFileSync(join(outDir, 'capture-report.json'), JSON.stringify(report, null, 2));
for (const r of report.runs) console.log(r.base, r.viewport.width, r.shots.map((s) => `${s.name}:${s.loaded}`).join(' '), 'consoleErr', r.consoleErrors.length, 'pageErr', r.pageErrors.length, 'failedReq', r.failedRequests.length, 'overflow', r.horizontalOverflow);
for (const [k, v] of Object.entries(report.served)) console.log('served', k, v.every((x) => x.matches));
