import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [base, output] = process.argv.slice(2);
if (!base || !output) throw new Error('Usage: node scripts/continuity-load-probe.mjs URL OUTPUT_DIRECTORY');
await mkdir(output, { recursive: true });

function samplePage() {
  const frames = [];
  const rect = node => {
    if (!node) return null;
    const { x, y, width, height } = node.getBoundingClientRect();
    return [x, y, width, height];
  };
  function sample(t) {
    const title = document.querySelector('main h1');
    const image = document.querySelector('.ph-portrait');
    const column = document.querySelector('.ph-shell');
    const route = document.querySelector('.site-page-enter');
    frames.push({
      t, title: rect(title), image: rect(image), column: rect(column), scroll: scrollY,
      ready: Boolean(image?.complete && image.naturalWidth),
      fonts: document.fonts.status, routeOpacity: route && Number(getComputedStyle(route).opacity),
      titleVisible: Boolean(title?.checkVisibility({ opacityProperty: true, visibilityProperty: true })),
    });
    requestAnimationFrame(sample);
  }
  window.probeFrames = frames;
  requestAnimationFrame(sample);
}

async function capture(browser, width) {
  const viewport = { width, height: 900 };
  const context = await browser.newContext({ viewport, recordVideo: { dir: output, size: viewport } });
  try {
    const page = await context.newPage();
    const delayed = {};
    await page.route('**/*', async route => {
      const url = route.request().url();
      const asset = url.includes('/images/profile-avatar.webp') ? 'portrait'
        : /\/inter-latin-wght-normal\.[^/]+\.woff2$/.test(url) ? 'font' : null;
      if (asset && !delayed[asset]) {
        delayed[asset] = url;
        await new Promise(resolve => setTimeout(resolve, 1200));
      }
      await route.continue();
    });
    await page.addInitScript(samplePage);
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.fonts.status === 'loaded' &&
      document.querySelector('.ph-portrait')?.naturalWidth > 0);
    await page.waitForTimeout(450);
    const frames = await page.evaluate(() => window.probeFrames);
    const content = frames.filter(f => f.title && f.image && f.column);
    const faults = [];
    const spans = (field, axes) => axes.map(axis => {
      const values = content.map(f => f[field][axis]);
      return Math.max(...values) - Math.min(...values);
    });
    const bounds = { title: spans('title', [0, 1, 2, 3]), image: spans('image', [0, 1, 2, 3]), column: spans('column', [0, 2]) };
    if (!delayed.portrait || !delayed.font || !content.some(f => !f.ready) ||
        !content.some(f => f.fonts === 'loading') || !content.at(-1)?.ready ||
        content.at(-1)?.fonts !== 'loaded') faults.push('Missing asset-loading interval');
    if (Object.values(bounds).flat().some(v => v > 1)) faults.push('Geometry changed by more than one CSS pixel');
    if (content.some(f => !f.titleVisible || f.routeOpacity !== 1)) faults.push('Content hidden during loading');
    if (content.some(f => Math.abs(f.scroll) > 1)) faults.push('Scroll moved during loading');
    const video = page.video();
    await page.close();
    await video.saveAs(path.join(output, width + '.webm'));
    await video.delete();
    await writeFile(path.join(output, width + '.json'), JSON.stringify({ delayed, frames }));
    return { width, frames: content.length, beforeDecode: content.filter(f => !f.ready).length, bounds, faults };
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
try {
  const reports = [];
  for (const width of [390, 816, 1024, 1216, 1440]) reports.push(await capture(browser, width));
  await writeFile(path.join(output, 'summary.json'), JSON.stringify(reports, null, 2));
  console.table(reports.map(({ width, frames, beforeDecode, faults }) => ({ width, frames, beforeDecode, faults: faults.join(', ') })));
  if (reports.some(report => report.faults.length)) process.exitCode = 1;
} finally {
  await browser.close();
}
