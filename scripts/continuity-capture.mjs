// node scripts/continuity-capture.mjs http://127.0.0.1:3000 /tmp/continuity [--baseline] [390 1440 ...]
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [base, output, ...options] = process.argv.slice(2);
if (!base || !output) throw Error('Supply the running static site URL and an evidence directory');
const baseline = options.includes('--baseline');
const requested = options.filter(arg => /^\d+$/.test(arg)).map(Number);
const widths = requested.length ? requested : [390, 619, 620, 621, 815, 816, 817, 1023, 1024, 1025, 1100, 1167, 1168, 1215, 1216, 1217, 1280, 1440, 1920];
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
  ? {executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE} : {channel:'chrome'});

function instrument() {
  const frames = [];
  let previous = [];
  try { previous = JSON.parse(sessionStorage.getItem('__continuityFrames') || '[]'); } catch {}
  window.auditPrevious = previous;
  addEventListener('pagehide', () => { try { sessionStorage.setItem('__continuityFrames', JSON.stringify([...previous, frames])); } catch {} });
  const selectors = {
    nav: '.site-rail', tools: '.header-actions', search: '#site-search-trigger',
    language: '.header-actions .language-switch', theme: '.appearance-trigger',
    indicator: '.site-rail [data-slot="segmented-control-indicator"]', selection: '.site-rail [data-selected]',
    main: '#main-content', title: 'main h1', column: '.ph-shell, .directory-page, .paper-body-grid, .project-detail, .atlas-document, .cv-page',
    toc: '.reading-layout-tools', preview: '.publication-margin', footer: '.site-footer',
    dialog: '[role="dialog"]', flight: 'body > img[data-original], .paper-image-flight',
    image: '.ph-portrait, #paper-feature img, .technical-figure img, .atlas-vector img, .research-plate-link img',
  };
  const nodes = new Map();
  const identities = new WeakMap();
  let count = 0;
  function element(key) {
    let node = nodes.get(key);
    if (!node?.isConnected || key === 'selection') {
      node = document.querySelector(selectors[key]);
      nodes.set(key,node);
    }
    return node;
  }
  function bounds(node) {
    if (!node || getComputedStyle(node).display === 'none') return null;
    const box = node.getBoundingClientRect();
    return [box.x,box.y,box.width,box.height].map(n => Math.round(n * 100) / 100);
  }
  function tick(t) {
    const nav = element('nav');
    if (nav) {
      const tools = element('tools');
      for (const node of [nav,tools]) if (node && !identities.has(node)) identities.set(node, ++count);
      const frame = {t: Math.round(t), path: location.pathname, scroll: scrollY, mark: window.auditMark,
        font: document.fonts.status, focus: document.activeElement?.id || document.activeElement?.tagName,
        navId: identities.get(nav), toolsId: identities.get(tools), scrollbar: innerWidth - document.documentElement.clientWidth};
      for (const key of Object.keys(selectors)) frame[key] = bounds(element(key));
      const img = element('image');
      frame.imageReady = img ? img.complete && img.naturalWidth > 0 : null;
      frame.titleText = element('title')?.textContent?.slice(0,64);
      const page = document.querySelector('.site-page-enter');
      frame.opacity = page ? Number(getComputedStyle(page).opacity) : 1;
      frames.push(frame);
    }
    requestAnimationFrame(tick);
  }
  window.auditFrames = frames;
  requestAnimationFrame(tick);
}

async function run(width) {
  const dir = path.join(output,String(width));
  await mkdir(dir,{recursive:true});
  const viewport = {width,height: width < 500 ? 844 : 900};
  const context = await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:width < 500,
    isMobile:width < 500,recordVideo:{dir,size:viewport}});
  const page = await context.newPage();
  const documents = [], marks = [], faults = [], checks = [], settled = [];
  let generation = 0;
  await page.addInitScript(instrument);
  const settle = () => page.waitForTimeout(430);
  async function mark(name) {
    marks.push({name, generation, ...await page.evaluate(label => {
      window.auditMark = label;
      return {path:location.pathname, t:Math.round(performance.now()), scroll:scrollY};
    },name)});
  }
  const saveDocument = async () => {
    const captured = await page.evaluate(() => ({previous:window.auditPrevious || [], current:window.auditFrames}));
    for (const frames of captured.previous) documents.push({generation:documents.length, frames});
    documents.push({generation:documents.length,frames:captured.current});
  };
  const item = selector => page.locator(selector).first();
  async function click(name,selector,destination) {
    await mark(name);
    await item(selector).click({timeout:6000});
    await page.waitForURL(url => url.pathname === destination);
    await settle();
    const sample = await page.evaluate(() => {
      const rect = el => {if (!el) return null; const r=el.getBoundingClientRect(); return [r.x,r.y,r.width,r.height].map(v=>Math.round(v*100)/100)};
      const title=document.querySelector('main h1'), canvas=document.querySelector('.ph-shell, .directory-page, .paper-body-grid, .project-detail, .atlas-document, .cv-page');
      const toc=document.querySelector('.reading-layout-tools');
      return {path:location.pathname, scroll:scrollY, title:rect(title), canvas:rect(canvas), tocVisible:!!toc && getComputedStyle(toc).display!=='none' && !!toc.getBoundingClientRect().width && !document.querySelector('.toc-toggle')?.getClientRects().length};
    });
    await page.waitForTimeout(100);
    sample.scrollAfter=await page.evaluate(()=>scrollY); settled.push(sample);
    if (!baseline && sample.path !== '/' && sample.title && sample.canvas && Math.abs(sample.title[0]-sample.canvas[0])>1) faults.push(`Title/canvas left edges differ on ${sample.path}: ${sample.title[0]} vs ${sample.canvas[0]}`);
    if (!baseline && Math.abs(sample.scrollAfter-sample.scroll)>2) faults.push(`Unexpected settled scroll on ${sample.path}: ${sample.scroll} → ${sample.scrollAfter}`);
  }
  const globalLink = route => '.site-rail a[href="' + route + '"]';
  const globalPage = async (from,to) => {
    const readingMore = item('#reader-more-trigger:visible');
    if (await readingMore.count()) {
      await mark('Open reading navigation');
      await readingMore.click();
      return click(from + ' → ' + to,`.site-drawer a[href="${to}"]`,to);
    }
    return click(from + ' → ' + to,globalLink(to),to);
  };
  const home = '/', research = '/research/', projects = '/projects/', paper = '/research/tide/';
  const project = '/projects/originmark/', architecture = project + 'architecture/';
  try {
    await page.goto(base);
    await settle();
    for (const section of [research,projects,'/writing/','/resources/','/cv/']) {
      await globalPage(home,section);
      await globalPage(section,home);
    }
    await click('Home → TIDE','main a[href^="' + paper + '"]',paper);
    await click('TIDE → Home (Back)','.work-back',home);
    await globalPage(home,research);
    await click('Research → TIDE','main a[href^="' + paper + '"]',paper);
    await click('TIDE → Research (Back)','.work-back',research);
    await click('Research → TIDE again','main a[href^="' + paper + '"]',paper);
    const toc = item('.toc-toggle:visible');
    if (await toc.count()) {
      await mark('Open contents'); await toc.click(); await settle();
      checks.push({name:'contents open',expanded:await toc.getAttribute('aria-expanded')});
      await mark('Close contents'); await toc.click(); await settle();
      checks.push({name:'contents closed',expanded:await toc.getAttribute('aria-expanded')});
    }
    const opener = item('#paper-feature .paper-feature-image');
    await opener.scrollIntoViewIfNeeded(); const beforeOverlay = await page.evaluate(() => scrollY);
    await mark('Open paper preview'); await opener.click();
    await page.getByRole('dialog').waitFor({state:'visible'}); await settle();
    await mark('Close paper preview'); await page.keyboard.press('Escape'); await settle();
    const afterOverlay = await page.evaluate(() => scrollY);
    checks.push({name:'preview scroll restoration',before:beforeOverlay,after:afterOverlay,delta:Math.abs(beforeOverlay-afterOverlay)});
    if (!baseline && Math.abs(beforeOverlay-afterOverlay)>4) faults.push('Preview close moved scroll by more than 4px');
    await page.evaluate(() => scrollTo({top:0,behavior:'instant'})); await settle();
    const nextPaper = '/research/sasbo/';
    const nextPaperLink = '.work-browse a[rel="next"], .work-footer a[rel="next"]';
    await click('Paper → next paper',nextPaperLink,nextPaper);
    await globalPage('paper',projects);
    await click('Projects → OriginMark','main a[href^="' + project + '"]',project);
    await click('OriginMark → Projects (Back)','.work-back',projects);
    await click('Projects → OriginMark again','main a[href^="' + project + '"]',project);
    const archLink = 'main a[href="' + architecture + '"]';
    if (baseline && !await item(archLink).count()) {
      // The published article omitted an entry point. Preserve both recordings
      // and distinguish this address-bar visit from the new in-article link.
      await mark('Baseline lacks architecture link; address-bar navigation');
      await saveDocument(); generation++;
      await page.goto(new URL(architecture,base).href);
      await settle();
    } else await click('Project → architecture',archLink,architecture);
    await click('Architecture → project','.atlas-back',project);
    const other = '.work-browse a[rel], .work-footer a[rel]';
    const otherPath = new URL(await item(other).getAttribute('href'),base).pathname;
    await click('Project → adjacent project',other,otherPath);
    await mark('Adjacent project → browser Back');
    await page.goBack();
    await page.waitForURL(url => url.pathname === project);
    await settle();
    await mark('Deep reading');
    await page.evaluate(() => scrollTo({top:Math.min(3200,document.documentElement.scrollHeight-innerHeight),behavior:'instant'}));
    await settle();
    await globalPage('deep project',home);
    const researchBox = await item(globalLink(research)).boundingBox();
    const homeBox = await item(globalLink(home)).boundingBox();
    await mark('Rapid Home → Research → Home');
    await page.mouse.click(researchBox.x + researchBox.width/2,researchBox.y + researchBox.height/2);
    await page.waitForURL(url => url.pathname === research);
    await page.waitForTimeout(65);
    await page.mouse.click(homeBox.x + homeBox.width/2,homeBox.y + homeBox.height/2);
    await page.waitForURL(url => url.pathname === home);
    await settle();
  } catch (e) { faults.push(String(e)); }
  await saveDocument();
  const frames = documents.flatMap(doc => doc.frames);
  const delta = key => {
    const boxes = frames.map(frame => frame[key]).filter(Boolean);
    return boxes.length ? Array.from({length:4},(_,i) =>
      Math.round(100*(Math.max(...boxes.map(b => b[i]))-Math.min(...boxes.map(b => b[i]))))/100) : [];
  };
  const chrome = Object.fromEntries(['nav','tools','search','language','theme','footer'].map(key => [key,delta(key)]));
  if (!baseline) {
    for (const key of ['nav','tools','search','language','theme']) {
      if ((chrome[key].length !== 4 && !['language','theme'].includes(key)) || chrome[key].some(d => d > 1)) faults.push(key+' changed: '+chrome[key].join(', '));
    }
    if (chrome.footer[0] > 1 || chrome.footer[2] > 1) faults.push('Footer inline bounds changed');
    if (frames.some(f => f.navId !== 1 || f.toolsId !== 2)) faults.push('Persistent chrome remounted');
  }
  // Once content exists, the shared canvas must remain present and stationary.
  const canvasDelta = delta('column');
  const firstContent = frames.findIndex(frame => frame.title && frame.column);
  const contentFrames = firstContent < 0 ? [] : frames.slice(firstContent);
  const missingContent = contentFrames.filter(frame => !frame.title || !frame.column).length;
  const wrapperFades = contentFrames.filter(frame => frame.opacity <= 0.01 && !frame.flight).length;
  const firstRouteFrames = Object.fromEntries(
    [...new Set(frames.map(frame => frame.path))].map(route => [route, frames.find(frame => frame.path === route)])
  );
  if (!baseline) {
    if (!contentFrames.length) faults.push('No painted title and canvas sampled');
    if (canvasDelta.length !== 4 || canvasDelta[0] > 1 || canvasDelta[2] > 1) faults.push('Canvas inline bounds changed: ' + canvasDelta.join(', '));
    if (missingContent) faults.push(`Missing title or canvas in ${missingContent} sampled frames`);
    if (wrapperFades) faults.push(`Page wrapper fully hidden without a work flight in ${wrapperFades} sampled frames`);
    if (settled.some(sample => !sample.title || !sample.canvas)) faults.push('Missing settled route title or canvas');
  }
  const desktopToc = settled.some(s => s.tocVisible) ? delta('toc') : [];
  if (!baseline && desktopToc.some((d,i) => i < 3 && d > 1)) faults.push('Contents rail moved: '+desktopToc.join(', '));
  // The active indicator travels between buttons inside the persistent rail.
  // Inspect intermediate frames in each uninterrupted document, excluding long capture gaps.
  const movement = [];
  for (const {frames: samples} of documents) for (let i=1;i<samples.length;i++) {
    const a=samples[i-1], b=samples[i];
    if (a.indicator?.[2] && b.indicator?.[2] && b.t-a.t <= 50) {
      const step=Math.hypot(b.indicator[0]-a.indicator[0],b.indicator[1]-a.indicator[1]);
      const target = b.selection;
      if (!baseline && target && b.t-a.t <= 34 && step > 3 &&
          Math.hypot(b.indicator[0]-target[0], b.indicator[1]-target[1]) < 1 &&
          a.selection && Math.hypot(a.selection[0]-target[0], a.selection[1]-target[1]) > 3) {
        faults.push('Indicator snapped to a new link at '+b.t+'ms ('+b.mark+')');
      }
      if (step>.1) movement.push({step:Math.round(step*100)/100,dt:b.t-a.t,mark:b.mark,t:b.t});
    }
  }
  // Compare only same-route, same-scroll adjacent frames at loading boundaries.
  const loadingShifts = [];
  for (const {frames: samples} of documents) for (let i=1;i<samples.length;i++) {
    const a=samples[i-1], b=samples[i];
    if (a.path !== b.path || Math.abs(a.scroll-b.scroll)>1 || b.t-a.t>50) continue;
    if ((a.font !== b.font || a.imageReady !== b.imageReady) && a.title && b.title) {
      const dx=Math.abs(a.title[0]-b.title[0]), dy=Math.abs(a.title[1]-b.title[1]);
      loadingShifts.push({path:b.path,t:b.t,kind:a.font!==b.font?'font':'image',dx,dy});
      const recent = marks.filter(m=>m.generation===documents.find(d=>d.frames===samples)?.generation && m.t<=b.t).at(-1);
      if (!baseline && (!recent || b.t-recent.t>600) && Math.max(dx,dy)>1) faults.push(`Title shifted ${Math.max(dx,dy)}px on ${b.path} during loading at ${b.t}ms`);
    }
  }
  if (!baseline) for (const c of checks) if (c.name==='contents open' && c.expanded!=='true' || c.name==='contents closed' && c.expanded!=='false') faults.push('Contents toggle failed: '+c.name);
  const result = {width, checks, loadingShifts, settled, canvasDelta, missingContent, wrapperFades, firstRouteFrames, firstSample:frames[0] || null, marks:marks.length, frames:frames.length, chrome, desktopToc, faults,
    indicatorMovingFrames:movement.length, largestIndicatorStep:movement.sort((a,b)=>b.step-a.step)[0]};
  if (!baseline && !settled.some(s=>s.path !== '/' && s.title && s.canvas)) result.faults.push('No title/canvas measurements captured');
  if (!baseline && !movement.length) result.faults.push('No moving selection indicator frames captured');
  const video=page.video();
  await context.close();
  await video.saveAs(path.join(dir,'journey.webm'));
  await video.delete();
  await writeFile(path.join(dir,'frames.json'),JSON.stringify({marks,checks,settled,documents}));
  await writeFile(path.join(dir,'summary.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
  return result;
}
try {
  const all = [];
  for (let i=0;i<widths.length;i+=2) all.push(...await Promise.all(widths.slice(i,i+2).map(run)));
  await writeFile(path.join(output,'summary.json'),JSON.stringify(all,null,2));
  if (all.some(r => r.faults.length)) process.exitCode=1;
} finally { await browser.close(); }
