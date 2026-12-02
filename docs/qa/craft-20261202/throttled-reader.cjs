// Call with a production preview URL and an evidence directory.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

async function main() {
  const [base, destination] = process.argv.slice(2);
  if (!base || !destination) throw Error('Supply a preview URL and evidence directory');
  fs.mkdirSync(destination, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 }, hasTouch: true,
      colorScheme: 'dark', reducedMotion: 'reduce',
    });
    await context.addInitScript(() => {
      localStorage.setItem('homepage-language', 'zh');
      window.readingVitals = { lcp: null, cls: 0 };
      for (const type of ['layout-shift', 'largest-contentful-paint']) {
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            if (type === 'layout-shift' && !entry.hadRecentInput) window.readingVitals.cls += entry.value;
            if (type === 'largest-contentful-paint') window.readingVitals.lcp = entry.startTime;
          }
        }).observe({ type, buffered: true });
      }
    });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    const network = { offline: false, latency: 120, downloadThroughput: 500000, uploadThroughput: 150000 };
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', network);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/research/tide/', { waitUntil: 'domcontentloaded', timeout: 90000 });
    const heading = page.locator('main h1');
    await heading.waitFor();
    await page.getByRole('button', {name:/目录/}).click({timeout:90000});
    const target = page.locator('.toc-links a:visible').last();
    const id = await target.getAttribute('href');
    await target.click();
    await page.waitForFunction(hash => location.hash === hash, id);
    await page.waitForFunction(() => document.querySelector('.toc-links [aria-current]')?.hash === location.hash);
    await page.evaluate(() => document.fonts.ready);
    const evidence = await page.evaluate(() => ({
      ...window.readingVitals, language: document.documentElement.lang,
      dark: document.documentElement.classList.contains('dark'),
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      width: document.documentElement.scrollWidth, viewport: innerWidth,
      anchor: location.hash, scroll: scrollY,
      poster: document.querySelector('#paper-feature img')?.currentSrc,
      flights: document.querySelectorAll('.paper-image-flight, .publication-flight').length,
      navigationTiming: performance.getEntriesByType('navigation')[0].toJSON(),
    }));
    assert.equal(evidence.width, evidence.viewport);
    assert.ok(evidence.dark && evidence.reduced && evidence.language === 'zh');
    assert.equal(evidence.flights, 0);
    await page.screenshot({ path: path.join(destination, 'slow-reader.png') });
    await page.locator('.work-back').click();
    await page.waitForURL('**/research/', {timeout:90000});
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(destination,'throttled-reader.json'),JSON.stringify({
      browser: browser.version(), cpuSlowdown:4, network, errors, fallback:page.url(), ...evidence,
    },null,2));
  } finally {
    await browser.close();
  }
}
main().catch(error => {console.error(error);process.exitCode=1;});
