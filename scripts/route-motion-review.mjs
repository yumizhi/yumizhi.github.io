// Capture the actual article journey, including browser history and reversals.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [base, root, variant = 'local'] = process.argv.slice(2);
if (!base || !root) throw new Error('Usage: node scripts/route-motion-review.mjs URL OUTPUT_DIRECTORY [capture-label]');

function instrument() {
  window.motionFrames = [];
  function box(element) {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return [rect.x, rect.y, rect.width, rect.height].map(value => Math.round(value * 100) / 100);
  }
  function sample(t) {
    const title = document.querySelector('main h1');
    const indicator = document.querySelector('.site-rail [data-slot=segmented-control-indicator]');
    window.motionFrames.push({
      t: Math.round(t), path: location.pathname, scroll: scrollY, title: box(title),
      indicator: box(indicator), clip: indicator && getComputedStyle(indicator).clipPath,
      departing: box(document.querySelector('[data-departing-selection]')),
      locator: box(document.querySelector('[data-work-locator]')),
      artwork: box(document.querySelector('[data-shared-plate]')),
      animations: document.getAnimations().map(a => ({name: a.animationName, id: a.id, pseudo: a.effect?.pseudoElement})),
      titleOpacity: title && Number(getComputedStyle(title).opacity),
      main: box(document.querySelector('main')), toc: box(document.querySelector('.article-section-nav')),
      dialog: box(document.querySelector('[role=dialog]')), picker: box(document.querySelector('.work-picker:has(.work-current)')),
      flight: Boolean(document.querySelector('.paper-image-flight, [data-shared-plate]')),
      focus: document.activeElement?.tagName,
    });
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}

async function capture(browser, width) {
  const dir = path.join(root, variant, String(width));
  await mkdir(dir, { recursive: true });
  const viewport = { width, height: 900 };
  const context = await browser.newContext({ viewport, recordVideo: { dir, size: viewport } });
  const page = await context.newPage();
  if (process.env.REDUCED_MOTION === '1') await page.emulateMedia({ reducedMotion: 'reduce' });
  if (process.env.CPU_THROTTLE) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU_THROTTLE) });
  }
  await page.addInitScript(instrument);
  if (process.env.REVIEW_LANGUAGE === 'zh') await page.addInitScript(() => localStorage.setItem('homepage-language', 'zh'));
  const marks = [];
  const wait = () => page.waitForTimeout(520);
  async function mark(name) {
    const state = await page.evaluate(() => ({ t: Math.round(performance.now()), path: location.pathname }));
    marks.push({ name, ...state });
  }
  async function click(name, selector, destination) {
    const control = page.locator(selector).first();
    await control.scrollIntoViewIfNeeded();
    await mark(name);
    await control.click();
    if (destination) await page.waitForURL(url => url.pathname === destination);
    await wait();
  }
  async function siteDestination(name, destination) {
    const more = page.locator('#reader-more-trigger:visible');
    if (await more.count()) {
      await click('Open reading navigation', '#reader-more-trigger');
      return click(name, `.site-drawer a[href="${destination}"]`, destination);
    }
    return click(name, `.site-rail [href="${destination}"]`, destination);
  }
  async function back(destination) {
    await mark('Browser Back');
    await page.goBack();
    await page.waitForURL(url => url.pathname === destination);
    await wait();
  }

  try {
    await page.goto(base);
    await wait();
    await click('Home → Research', '.site-rail [href="/research/"]', '/research/');
    await click('Research → TIDE', 'main a[href^="/research/tide/"]', '/research/tide/');
    if (await page.locator('.toc-toggle:visible').count()) {
      await click('Open contents', '.toc-toggle:visible');
      await click('Close contents', '.toc-toggle:visible');
    } else {
      await click('Select method chapter', '.toc-links [href="#method"]');
    }
    await click('Expand paper image', '#paper-feature .paper-feature-image');
    await page.getByRole('dialog').waitFor({ state: 'visible' });
    await mark('Close paper image');
    await page.keyboard.press('Escape');
    await wait();
    await click('Open work picker', '.work-picker:visible');
    await click('TIDE → SASBO', '[data-work-picker][href="/research/sasbo/"]:visible', '/research/sasbo/');
    await back('/research/tide/');
    await mark('Rapid forward and back');
    await page.goForward(); await page.waitForURL(url => url.pathname === '/research/sasbo/'); await page.goBack(); await page.waitForURL(url => url.pathname === '/research/tide/'); await wait();
    await siteDestination('Paper → Projects', '/projects/');
    await click('Projects → OriginMark', 'main a[href^="/projects/originmark/"]', '/projects/originmark/');
    await click('Open work picker', '.work-picker:visible');
    await click('OriginMark → EPUB Toolkit', '[data-work-picker][href="/projects/epub-toolkit/"]:visible', '/projects/epub-toolkit/');
    await back('/projects/originmark/');
    await siteDestination('Return Home', '/');
  } catch (error) {
    console.error(variant, width, error);
    process.exitCode = 1;
  } finally {
    const data = await page.evaluate(() => ({ frames: window.motionFrames }));
    const video = page.video();
    await context.close();
    await video.saveAs(path.join(dir, 'journey.webm'));
    await video.delete();
    await writeFile(path.join(dir, 'frames.json'), JSON.stringify({ marks, ...data }));
    console.log(variant, width, data.frames.length, 'frames');
  }
}

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
try {
  for (const width of [390, 1440]) await capture(browser, width);
} finally {
  await browser.close();
}
