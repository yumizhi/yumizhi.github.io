import { getWritingEntries } from '../src/lib/posts';
import {test,expect} from './fixtures';
import type { BrowserContext, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
const wcag21AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

function allowClipboard(context: BrowserContext) {
 // WebKit permits writes through the click gesture and exposes only the read permission.
 const webkit = context.browser()?.browserType().name() === 'webkit';
 return context.grantPermissions(webkit ? ['clipboard-read'] : ['clipboard-read', 'clipboard-write']);
}

async function choosePreview(page: Page, name: string) {
 const button = page.getByRole('group', { name: 'Choose preview' }).getByRole('button', { name, exact: true });
 await button.click();
 await expect(button).toHaveAttribute('aria-pressed', 'true');
}

async function jumpToSection(page: Page, name: string) {
 const nav = page.locator('.article-section-nav');
 const toggle = nav.getByRole('button', { name: /^Contents(?:\s|$)/ });
 if (await toggle.isVisible()) await toggle.click();
 await nav.getByRole('link', { name, exact: true }).click();
 await expect(page.getByRole('menu')).toHaveCount(0);
}

const details = [
 '/research/tide/', '/research/sasbo/', '/research/sparse-meta-learning/',
 '/projects/personal-agent/', '/projects/originmark/', '/projects/epub-toolkit/',
];
const allRoutes = ['/', '/research/', '/projects/', '/writing/', '/resources/', '/cv/', ...details];
const sizes=[{width:1440,height:900},{width:1280,height:800},{width:768,height:1024},{width:390,height:844},{width:375,height:812},{width:320,height:740}];
for(const viewport of sizes){test(`responsive pages ${viewport.width}x${viewport.height}`,async({page})=>{
 await page.setViewportSize(viewport);
 test.setTimeout(90_000);
 for(const route of allRoutes){
  await page.goto(route);await page.locator('h1').waitFor();await page.waitForTimeout(150);await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode().catch(()=>{});}));});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const broken=await page.locator('img').evaluateAll(images=>images.filter(i=>i instanceof HTMLImageElement&&i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src')));expect(broken).toEqual([]);
  if (viewport.width === 320) continue;
  const slug=route==='/'?'home':route.split('/').filter(Boolean).join('-');
  await fs.mkdir('docs/qa/screenshots',{recursive:true});await page.screenshot({path:`docs/qa/screenshots/${slug}-${viewport.width}x${viewport.height}.png`,fullPage:!details.includes(route)});
 }
});}
test('home conveys identity and research in the first desktop viewport',async({page})=>{
 await page.setViewportSize(sizes[0]);await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toContainText('Yihan Meng');
 const study=page.getByTestId('research-card-tide').getByRole('link',{name:/TIDE: Trajectory/});
 await page.evaluate(()=>document.fonts.ready);
 const box=await study.boundingBox();expect(box!.y+box!.height).toBeLessThan(900);
 await expect(page.getByRole('link',{name:'Scholar',exact:true})).toHaveAttribute('href',/sMZ0X6sAAAAJ/);
});
test('TIDE opens the paper and supports search from both directories', async ({ page }) => {
 const images = ['/images/tide-paper/clean-street.webp', '/images/tide-paper/tree-street.webp', '/images/tide-paper/tide-street.webp'];
 const coverImages = () => page.locator('[data-testid="research-card-tide"] .comparison-cover img')
   .evaluateAll(nodes => nodes.map(img => img.getAttribute('src')));
 await page.goto('/');
 const tide = page.getByTestId('research-card-tide');
 await expect(tide.getByRole('link', { name: 'PDF', exact: true })).toHaveAttribute('href', /tide-neurips-2026\.pdf/);
 await expect.poll(coverImages).toEqual(images);
 await expect(page.getByText('Same prompt, same seed')).toHaveCount(0);
 await tide.getByRole('link', { name: /TIDE: Trajectory/ }).click();
 await expect(page).toHaveURL(/research\/tide\/\?from=home/);
 await expect(page.locator('#image-comparison img').first()).toHaveAttribute('src', '/images/tide-paper/clean-street.webp');

 await page.goto('/research/');
 await page.getByRole('button', { name: 'Watermarking', exact: true }).click();
 await page.getByRole('textbox', { name: 'Search research' }).fill('正交');
 await page.getByRole('button', { name: 'Grid', exact: true }).click();
 await expect.poll(coverImages).toEqual(images);
 await page.getByRole('button', { name: 'List', exact: true }).click();
 await expect(page.locator('.publication-row')).toHaveCount(1);
 await page.getByRole('button', { name: 'Search site' }).click();
 const search = page.getByRole('dialog');
 await search.getByRole('combobox').fill('正交');
 await expect(search.getByRole('option', { name: /^TIDE/ })).toBeVisible();
});
test('research filters, search, empty state, and compact list',async({page})=>{
 await page.goto('/research/');
 const all = page.getByRole('button', {name: 'All', exact: true});
 const watermarking = page.getByRole('button', {name: 'Watermarking', exact: true});
 await expect(all).toHaveAttribute('aria-pressed', 'true');
 await all.focus();
 await page.keyboard.press('ArrowRight');
 await expect(watermarking).toBeFocused();
 await page.keyboard.press('Space');
 await expect(watermarking).toHaveAttribute('aria-pressed', 'true');await expect(page.locator('.research-summary-strip, .result-count, .filter-count')).toHaveCount(0);await expect(page.getByTestId('research-card-sasbo')).toHaveCount(0);
 await page.getByRole('button',{name:'All',exact:true}).click();await page.getByRole('button',{name:'List',exact:true}).click();await expect(page.locator('.publication-row')).toHaveCount(3);
 const first = page.locator('.publication-row').first();
 await expect(first.locator('.authors strong')).toHaveText('Yihan Meng');
 const abstract = first.getByRole('button', {name:'Abstract', exact:true});
 await expect(abstract).toHaveAttribute('aria-expanded', 'false');
 await abstract.click();
 await expect(first.locator('.publication-row-abstract')).toBeVisible();
 await expect(first.getByRole('button', {name:'Hide abstract'})).toHaveAttribute('aria-expanded', 'true');
 await page.getByRole('textbox',{name:'Search research'}).fill('unfindable');await expect(page.getByText('No matching publications')).toBeVisible();await page.getByRole('button',{name:'Clear filters'}).click();await expect(page.locator('.publication-row')).toHaveCount(3);
});
test('command search supports keyboard selection and Escape',async({page})=>{
 await page.goto('/');await page.keyboard.press('Control+k');const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await dialog.getByRole('combobox').fill('TIDE');await page.keyboard.press('Enter');await expect(page).toHaveURL(/\/research\/tide\//);
 await page.getByRole('button',{name:'Search site'}).click();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('command search finds the published diffusion essay by its Chinese title', async ({page}) => {
 await page.goto('/');
 await page.getByRole('button', {name:'Search site'}).click();
 const dialog = page.getByRole('dialog');
 for (const post of getWritingEntries()) {
   await dialog.getByRole('combobox').fill(post.title);
   await expect(dialog.getByText(post.title, {exact:true})).toBeVisible();
 }
});
test('theme persists and dark homepage remains accessible',async({page})=>{
 await page.setViewportSize(sizes[0]);await page.goto('/');await page.getByRole('button',{name:'Appearance: System'}).click();await page.getByRole('menuitemradio',{name:'Dark'}).click();await expect(page.locator('html')).toHaveClass(/dark/);await page.reload();await expect(page.locator('html')).toHaveClass(/dark/);
 await page.screenshot({path:'docs/qa/screenshots/home-dark-1440x900.png',fullPage:true});
 const results=await new AxeBuilder({page}).withTags(wcag21AA).analyze();expect(results.violations).toEqual([]);
 await expect(page.locator('head meta[name=theme-color]').first()).toHaveAttribute('content', '#0e0e11');
 await page.emulateMedia({ colorScheme: 'light' });
 const appearance = page.getByRole('button', { name: 'Appearance: Dark' });
 await appearance.focus();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('menuitemradio', { name: 'Dark' })).toHaveAttribute('aria-checked', 'true');
 await page.getByRole('menuitemradio', { name: 'System' }).click();
 await expect(page.getByRole('button', { name: 'Appearance: System' })).toBeFocused();
 await expect(page.locator('html')).toHaveClass(/light/);
 await expect(page.locator('#theme-color-override')).toHaveCount(0);
});
test('compact navigation keeps labeled touch targets and tablet orientation keeps its layout', async ({ page }) => {
 const nav = page.getByRole('navigation', { name: 'Main navigation' });
 for (const [width, height] of [[320, 740], [390, 844], [620, 900], [621, 900], [815, 900], [816, 900], [820, 500], [820, 1180]]) {
  await page.setViewportSize({ width, height });
  await page.goto('/research/');
  const primary = [nav.getByRole('link', { name: 'Research' }), nav.getByRole('link', { name: 'Projects' }), page.getByRole('button', { name: 'Search site' })];
  for (const target of primary) {
   await expect(target).toBeVisible();
   const box = (await target.boundingBox())!;
   expect(box.width).toBeGreaterThanOrEqual(44);
   expect(box.height).toBeGreaterThanOrEqual(44);
   expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
  if (width <= 390) {
   await expect(nav.getByRole('link')).toHaveCount(2);
   const more = (await page.getByRole('button', { name: 'More navigation options' }).boundingBox())!;
   expect(more.width).toBeGreaterThanOrEqual(44);
   expect(more.height).toBeGreaterThanOrEqual(44);
   expect(more.x + more.width).toBeLessThanOrEqual(width);
  }
  if (width >= 815) {
   await expect(nav.getByRole('link', { name: 'Research' })).toHaveCSS('min-height', '44px');
   await expect(nav.getByRole('link')).toHaveCount(6);
   const [first, last] = await Promise.all([nav.getByRole('link').first().boundingBox(), nav.getByRole('link').last().boundingBox()]);
   expect(last!.y).toBe(first!.y);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 }
});

test('compact reading uses one solid bar with measured scroll and accessible navigation', async ({ page }) => {
 await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
 for (const [width, height, url] of [
  [320, 640, '/research/tide/'], [390, 844, '/research/sasbo/'],
  [820, 1180, '/projects/originmark/'], [820, 400, '/projects/originmark/'],
  [1280, 460, '/projects/originmark/architecture/'],
 ] as const) {
  await page.setViewportSize({ width, height });
  await page.goto(url);
  const reader = page.locator('.work-reader-sticky');
  await expect(page.locator('.site-header')).not.toBeVisible();
  await expect(reader.getByRole('button', { name: 'More', exact: true })).toBeVisible();
  await expect(reader.getByRole('link', { name: /^Back to / })).toBeVisible();
  await expect(reader.locator('.work-picker-sheet')).toBeVisible();
  await expect(reader.getByRole('button', { name: /^Contents/ })).toBeVisible();
  await page.addStyleTag({ content: '.reading-layout-tools * { line-height:1.5!important; letter-spacing:.12em!important; word-spacing:.16em!important }' });
  for (const control of await reader.locator('.work-back, .work-picker-sheet, .toc-toggle, .reader-more').all()) {
   const box = (await control.boundingBox())!;
   expect(Math.round(box.width)).toBeGreaterThanOrEqual(44);
   expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
   expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect(reader).toBeInViewport();
  await page.evaluate(() => window.scrollTo({ top: 840, behavior: 'instant' }));
  await expect(reader).toBeInViewport();
  const toggle = reader.getByRole('button', { name: /^Contents/ });
  await toggle.press('Enter');
  const chapter = reader.locator('.toc-links a').nth(1);
  const id = (await chapter.getAttribute('href'))!;
  await chapter.press('Enter');
  await expect(page.locator(id)).toBeFocused();
  expect((await page.locator(id).boundingBox())!.y).toBeGreaterThanOrEqual((await reader.boundingBox())!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 }
});

test.describe('Touchscreen tablet reader', () => {
 test.use({ hasTouch: true });
 test('OriginMark preview focus and touch clear the compact reader at tablet size', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('homepage-language', 'zh'));
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto('/projects/originmark/');
  const control = page.getByRole('group', { name: '切换预览' }).getByRole('button').first();
  const reader = page.locator('.work-reader-sticky');
  await expect(control).toBeAttached();
  await control.evaluate(element => {
   window.scrollBy({ top: element.getBoundingClientRect().top - 30, behavior: 'instant' });
   (element as HTMLElement).focus({ preventScroll: true });
  });
  await expect.poll(async () => (await control.boundingBox())!.y).toBeGreaterThan((await reader.boundingBox())!.height);
  await control.press('Enter');
  await expect(control).toHaveAttribute('aria-pressed', 'true');
  await control.tap();
  await expect(control).toHaveAttribute('aria-pressed', 'true');
 });
});

test('reader More hands off to search and both layers return focus', async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 await page.goto('/research/tide/#verification');
 const more = page.locator('#reader-more-trigger');
 await more.press('Enter');
 const navigation = page.getByRole('dialog', { name: 'Navigation' });
 await expect(navigation.getByRole('link', { name: 'Projects' })).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(more).toBeFocused();
 await more.press('Enter');
 await navigation.getByRole('button', { name: 'Search site' }).click();
 const query = page.getByRole('combobox', { name: 'Search query' });
 await expect(query).toBeFocused();
 await query.fill('SASBO');
 await expect(page.getByRole('option', { name: /^SASBO:/ })).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(more).toBeFocused();
});

test('stored language and appearance are present before hydration', async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 await page.emulateMedia({ colorScheme: 'dark' });
 await page.addInitScript(() => {
  localStorage.setItem('homepage-language', 'zh');
  localStorage.setItem('theme', 'light');
 });
 await page.route(/\/_next\/static\/.*\.js(?:[?]|$)/, route => route.abort());
 await page.goto('/');
 await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
 const nav = page.getByRole('navigation', { name: '主导航' });
 await expect(nav.getByRole('link', { name: '研究' })).toBeVisible();
 await expect(page.getByRole('link', { name: '跳至正文' })).toBeAttached();
 await expect(page.getByRole('button', { name: '更多导航选项' })).toBeVisible();
 await expect(page.locator('head meta[name=theme-color]').first()).toHaveAttribute('content', '#ffffff');
});

test('touch research links and mobile navigation work directly',async({page})=>{
 await page.setViewportSize(sizes[3]);await page.goto('/');const card=page.getByTestId('research-card-tide');await expect(card.getByRole('heading')).toBeVisible();await card.getByRole('link',{name:/TIDE: Trajectory/}).click();await expect(page).toHaveURL(/\/research\/tide\//);
 await page.getByRole('button',{name:'More',exact:true}).click();await page.getByRole('dialog',{name:'Navigation'}).getByRole('link',{name:'Research',exact:true}).click();await expect(page).toHaveURL(/\/research\/$/);await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('the paper keeps the poster, abstract and citation accessible',async({page,context})=>{
 await page.setViewportSize(sizes[0]);
 await allowClipboard(context);await page.goto('/research/tide/');
 const poster = page.locator('#paper-feature');
 const inspect = poster.getByRole('button', { name: /^Zoom/ });
 await inspect.click();
 const dialog = page.getByRole('dialog', { name: 'Conference Poster · NeurIPS 2026' });
 await expect(dialog.getByRole('img')).toBeVisible();
 await expect(dialog.getByRole('link', {name: 'Open PDF'})).toHaveAttribute('href', /poster\.pdf$/);
 await page.screenshot({ path: 'docs/qa/screenshots/research-tide-poster-lightbox-1440x900.png' });
 await dialog.getByRole('button', { name: 'Actual size' }).click();
 await expect(dialog.getByRole('region')).toHaveAttribute('data-zoomed', 'true');
 await page.keyboard.press('Escape');
 await expect(inspect).toBeFocused();
 await expect(page.locator('#image-comparison').getByRole('img', { name: 'TIDE · Street' })).toBeVisible();
 await jumpToSection(page, 'Abstract');
 await expect(page).toHaveURL(/#abstract$/);
 await expect(page.locator('#abstract')).toContainText('Watermarking text-to-image diffusion models');
 await page.getByRole('button',{name:'Copy BibTeX'}).first().click();await expect(page.getByRole('button',{name:'Copied',exact:true}).first()).toBeVisible();
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('meng2026tide');
});
test('TIDE editing examples present both sources under every transformation', async ({ page }) => {
 await page.goto('/research/tide/#timing');
 const figure = page.locator('#timing');
 await expect(figure.getByRole('button')).toHaveCount(0);
 await expect(figure.locator('img')).toHaveCount(12);
 for (const scene of ['street','car']) {
   for (const edit of ['rotate','crop','blur','noise','jpeg']) {
     await expect(figure.locator('img[src$="' + scene + '-' + edit + '.webp"]')).toBeVisible();
   }
 }
 await expect(figure.getByRole('link', {name:'Figure 5'})).toHaveAttribute('href', /#page=14$/);
});
test('worked paper equations fit the mobile reading column', async ({ page }) => {
 await page.setViewportSize({ width: 320, height: 800 });
 for (const slug of ['tide', 'sasbo', 'sparse-meta-learning']) {
   await page.goto(`/research/${slug}/`);
   const prose = page.locator('#method .tide-prose').first();
   await expect(prose).toHaveCSS('text-align', 'start');
   await page.evaluate(() => document.fonts.ready);
   const equations = page.locator('.paper-equation-math');
   expect(await equations.count()).toBeGreaterThan(2);
   for (const equation of await equations.all()) {
     await expect(equation.locator('math')).toHaveCount(1);
     expect(await equation.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
   }
 }
});
test('home and the directories share their outside edges during navigation', async ({ page }) => {
 await page.setViewportSize({ width: 1440, height: 900 });
 await page.goto('/');
 const home = page.getByRole('link', { name: 'Home', exact: true });
 const initialButton = (await home.boundingBox())!;
 const initialPage = (await page.locator('.ph-shell').boundingBox())!;
 const nav = page.getByRole('navigation', { name: 'Main navigation' });

 for (const [path, label] of [['research', 'Research'], ['projects', 'Projects'], ['writing', 'Writing'], ['resources', 'Resources']]) {
   await nav.getByRole('link', { name: label, exact: true }).click();
   await expect(page).toHaveURL(new RegExp('/' + path + '/$'));
   await expect(page.locator('.site-page-enter')).toHaveCSS('animation-name', 'none');
   await expect(page.locator('.directory-page .page-heading > p')).toHaveCount(0);
   const button = (await home.boundingBox())!;
   const column = (await page.locator('.directory-page').boundingBox())!;
   expect([button.x, button.y, button.width, button.height]).toEqual([initialButton.x, initialButton.y, initialButton.width, initialButton.height]);
   expect([column.x, column.width]).toEqual([initialPage.x, initialPage.width]);
 }

 await page.emulateMedia({ reducedMotion: 'reduce' });
 await home.click();
 await expect(page).toHaveURL(new URL('/', page.url()).href);
 await expect(page.locator('.site-page-enter')).toHaveCSS('animation-name', 'none');
});
test('resource preview restores keyboard focus and switches to a useful empty category', async ({page}) => {
 await page.goto('/resources/');
 const preview = page.getByRole('button', {name:'Preview TIDE — NeurIPS 2026', exact:true});
 await preview.focus();
 await page.keyboard.press('Enter');
 const dialog = page.getByRole('dialog');
 await expect(dialog.getByRole('heading')).toBeFocused();
 await expect(dialog.getByRole('link', {name:/^Open full PDF/})).toHaveAttribute('href', /tide-neurips-2026.pdf/);
 await dialog.getByRole('button', {name:'More PDF actions'}).click();
 await expect(dialog.getByRole('menuitem', {name:'Download', exact:true})).toHaveAttribute('download', '');
 await page.keyboard.press('Escape');
 await expect(dialog.getByRole('menu')).toBeHidden();
 await page.keyboard.press('Escape');
 await expect(preview).toBeFocused();
 await preview.press('Enter');
 await dialog.getByRole('button', {name:'Close', exact:true}).click();
 await expect(preview).toBeFocused();
 await page.getByRole('button', {name:'Posters', exact:true}).click();
 await expect(page.getByRole('heading', {name:'TIDE — NeurIPS 2026 Poster'})).toBeVisible();
 await page.emulateMedia({reducedMotion:'reduce'});
 const slides = page.getByRole('button', {name:'Slides (0)', exact:true});
 await expect(slides).toBeHidden();
 await page.getByText('All categories', {exact:true}).click();
 await slides.click();
 await expect(page.getByRole('heading', {name:'No slides published yet'})).toBeVisible();
 await expect(page.locator('.resource-row')).toHaveCount(0);
 await page.getByRole('button', {name:'Show all resources'}).click();
 await expect(page.locator('.resource-row')).toHaveCount(5);
});

test('the mobile CV preview has readable actions and restores focus', async ({page}) => {
 await page.setViewportSize({width:390, height:844});
 await page.emulateMedia({colorScheme:'dark', reducedMotion:'reduce'});
 await page.goto('/cv/');
 const education = page.locator('.resume-education-row').first();
 await expect(education).toHaveCSS('flex-direction', 'column');
 await expect(page.locator('.resume-contact').first()).toHaveCSS('font-size', '14px');
 await expect(page.getByRole('link', {name:'Download PDF'})).toHaveAttribute('download', '');
 const preview = page.getByRole('button', {name:'View PDF'});
 await preview.click();
 const dialog = page.getByRole('dialog');
 await expect(dialog.getByRole('heading')).toBeFocused();
 const close = dialog.getByRole('button', {name:'Close', exact:true});
 const open = dialog.getByRole('link', {name:/^Open full PDF/});
 expect((await close.boundingBox())?.width).toBeGreaterThanOrEqual(44);
 expect((await close.boundingBox())?.height).toBeGreaterThanOrEqual(44);
 expect((await open.boundingBox())?.height).toBeGreaterThanOrEqual(44);
 await expect(open).toHaveAttribute('target', '_blank');
 const zoom = dialog.getByRole('button', {name:'Zoom preview'});
 await zoom.click();
 await expect(dialog.getByRole('button', {name:'Fit to width'})).toHaveAttribute('aria-pressed', 'true');
 const region = dialog.getByRole('region', {name:'First-page preview'});
 await expect.poll(() => region.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
 await region.focus();
 await page.keyboard.press('Escape');
 await expect(preview).toBeFocused();
 await preview.click();
 await close.click();
 await expect(preview).toBeFocused();
});

test('writing links to the published diffusion article in one tab stop', async ({ page }) => {
 await page.goto('/writing/');
 const article = page.locator('main article');
 await expect(article).toHaveCount(1);
 await expect(article.getByRole('heading', { name: /Diffusion Model的直观理解/ })).toBeVisible();
 await expect(article.getByText('Chinese · Notion · Opens in a new tab')).toBeVisible();
 await expect(article.getByRole('link')).toHaveCount(1);
 const title = article.getByRole('link', {name:/Diffusion Model的直观理解/});
 await expect(title).toHaveAttribute('href', 'https://lappland-saluzzo.notion.site/understand-diffusion-model');
 await expect(title).toHaveAttribute('target', '_blank');
});
test('project detail changes the actual screenshot',async({page})=>{
 await page.goto('/projects/epub-toolkit/');await choosePreview(page, 'Inspect');await expect(page.locator('.stage-capture[aria-hidden=false] img')).toHaveAttribute('src',/epub-panel-inspect/);
});
for (const route of [...allRoutes, ...['originmark','epub-toolkit','personal-agent'].map(slug => '/projects/' + slug + '/architecture/'), '/404.html', '/about/']) {
 for (const colorScheme of ['light', 'dark'] as const) {
  test(`accessibility ${colorScheme} ${route}`, async ({ page }) => {
   test.setTimeout(120_000);
   await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
   for (const viewport of sizes) {
    await page.setViewportSize(viewport);
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), route).toBeLessThanOrEqual(0);
    for (const equation of await page.locator('.paper-equation-math').all()) {
     expect(await equation.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    }
    const result = await new AxeBuilder({ page }).withTags(wcag21AA).analyze();
    expect(result.violations, route + ' at ' + viewport.width).toEqual([]);
    if (colorScheme === 'dark' && viewport.width === 1440 && ['/research/tide/', '/projects/personal-agent/', '/projects/originmark/'].includes(route)) {
     await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(14, 14, 17)');
     await page.screenshot({ path: `docs/qa/screenshots/${route.split('/').filter(Boolean).join('-')}-dark-1440x900.png` });
    }
   }
  });
 }
}

test('paper and project details keep the white editorial frame', async ({ page }) => {
 await page.setViewportSize(sizes[0]);
 await page.emulateMedia({ colorScheme: 'light' });
 await page.goto('/');
 const home = (await page.locator('.ph-shell').boundingBox())!;
 expect(home.width).toBe(784);
 await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
 const read = page.getByTestId('research-card-tide').getByRole('link', { name: /TIDE: Trajectory/ });
 await expect(read.locator('svg')).toHaveCount(0);
 await read.click();
 for (const selector of ['.tide-masthead', '.paper-body-grid']) {
   const detail = (await page.locator(selector).boundingBox())!;
   expect(detail.width).toBe(home.width);
   expect(detail.x + detail.width / 2).toBe(home.x + home.width / 2);
 }
 await expect(page.locator('.paper-masthead-band')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
 await expect(page.locator('.article-section-nav a')).toHaveCount(5);
 await expect(page.locator('.reader-progress-ring')).toHaveCount(0);
 for (const path of details) {
   await page.goto(path);
   const detail = page.locator(path.startsWith('/research') ? '.paper-body-grid' : '.project-detail');
   const box = (await detail.boundingBox())!;
   expect(box.width, path).toBe(home.width);
   expect(box.x + box.width / 2, path).toBe(home.x + home.width / 2);
 }
});

test('contact buttons copy the email and offer to open mail', async ({ page, context }) => {
 await allowClipboard(context);
 await page.goto('/');
 for (const selector of ['.ph-contact', '.site-footer']) {
   await page.locator(selector).getByRole('button', { name: /copy email address/i }).click();
   await expect(page.getByRole('button', { name: 'Open mail' })).toBeVisible();
   expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('mengyihan@smail.nju.edu.cn');
 }
});

test('citations switch formats with the keyboard and download BibTeX', async ({ page, context }) => {
 await allowClipboard(context);
 await page.goto('/');
 await page.getByRole('button', { name: 'Cite TIDE' }).click();
 const popover = page.getByRole('dialog', { name: 'Cite TIDE' });
 await popover.getByRole('tab', { name: 'BibTeX' }).focus();
 await page.keyboard.press('ArrowRight');
 await expect(popover.getByRole('tab', { name: 'APA' })).toHaveAttribute('aria-selected', 'true');
 await expect(popover.getByRole('tabpanel')).toContainText('Meng, Y.');
 await popover.getByRole('tab', { name: 'GB/T 7714' }).click();
 await popover.getByRole('button', { name: 'Copy GB/T 7714', exact: true }).click();
 await expect(popover.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
 expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('[C]');
 const download = page.waitForEvent('download');
 await popover.getByRole('button', { name: 'Download .bib for TIDE' }).click();
 expect((await download).suggestedFilename()).toBe('tide-2026.bib');
 await page.keyboard.press('Escape');
 await expect(popover).toBeHidden();
});

test('command quick actions are below research and the TIDE citation copies', async ({ page, context }) => {
 await allowClipboard(context);
 await page.goto('/');
 await page.keyboard.press('Meta+k');
 const dialog = page.getByRole('dialog');
 await expect(dialog.getByText('Quick Actions', { exact: true })).toBeVisible();
 const search = dialog.getByRole('combobox');
 await search.fill('TIDE');
 await expect(dialog.getByRole('option').first()).toHaveText(/Trajectory-Aware Watermark/);
 await search.fill('copy tide bibtex');
 await page.keyboard.press('Enter');
 await expect(dialog).toBeHidden();
 expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('meng2026tide');
 await page.getByRole('button', {name:'Search site'}).click();
 await dialog.getByRole('combobox').fill('conference poster');
 await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/resources\/\?file=tide-poster$/);
 await expect(page.getByRole('dialog', { name: 'TIDE — NeurIPS 2026 Poster' })).toBeVisible();
});

test('resources use first-page previews and switch with arrow keys', async ({ page, context }) => {
 await allowClipboard(context);
 await page.goto('/resources/');
 await expect(page.locator('.resource-thumb-btn img')).toHaveCount(5);
 await page.getByRole('button', { name: 'Open first-page preview of TIDE — NeurIPS 2026', exact: true }).click();
 await page.keyboard.press('ArrowRight');
 await expect(page.getByRole('dialog', { name: 'SASBO — PAKDD 2024' })).toBeVisible();
 await page.keyboard.press('ArrowLeft');
 const dialog = page.getByRole('dialog', { name: 'TIDE — NeurIPS 2026', exact: true });
 await expect(dialog.getByRole('img')).toHaveAttribute('src', /tide-page\.webp/);
 await dialog.getByRole('button', {name:'More PDF actions'}).click();
 await dialog.getByRole('menuitem', { name: 'Copy link', exact: true }).click();
 expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/files\/tide-neurips-2026\.pdf$/);
});

test('OriginMark shows its architecture and pipeline and CV retains its reading controls', async ({ page }) => {
 await page.goto('/projects/originmark/');
 await expect(page.locator('#originmark-architecture')).toBeVisible();
 await expect(page.locator('#originmark-media-pipeline')).toBeVisible();
 await expect(page.locator('.code-design')).toHaveCount(0);
 await page.goto('/cv/');
 await expect(page.locator('.cv-toolbar-title').getByText('CV', { exact: true })).toBeVisible();
 await expect(page.getByText('Updated Nov 2026')).toBeVisible();
 const sheet = page.getByRole('button', { name: 'Print Sheet' });
 const web = page.getByRole('button', { name: 'Interactive Web' });
 await expect(web).toHaveAttribute('aria-pressed', 'true');
 await expect(page.locator('.resume-study-pill').first()).toHaveAttribute('href', '/research/tide/');
 const projects = page.locator('#cv-engineering');
 const projectStudies = projects.getByRole('link', { name: 'Project case study' });
 await expect(projectStudies).toHaveCount(3);
 for (const [index, slug] of ['personal-agent', 'originmark', 'epub-toolkit'].entries()) {
   await expect(projectStudies.nth(index)).toHaveAttribute('href', `/projects/${slug}/`);
 }
 await expect(projects.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', /github\.com\/yumizhi\/lightweight_epub_merge_tool$/);
 await expect(projects.getByRole('link', { name: 'Live demo' })).toHaveAttribute('href', /yumizhi\.github\.io\/lightweight_epub_merge_tool\/$/);
 await sheet.click();
 await expect(page.locator('.resume-study-pill').first()).toBeHidden();
 await expect(projectStudies).toHaveCount(0);
 await expect(page.locator('.resume-sheet')).toHaveCount(2);
 await web.click();
 await page.getByRole('navigation', { name: 'CV sections' }).getByRole('link', { name: 'Research' }).click();
 await expect(page).toHaveURL(/#cv-research$/);
});

test('device controls switch to the captured mobile screenshot', async ({ page }) => {
 for (const [slug, pattern] of [['personal-agent', /workspace-mobile/], ['epub-toolkit', /merge-mobile/]] as const) {
   await page.goto('/projects/' + slug + '/');
   await page.getByRole('button', { name: 'Mobile', exact: true }).click();
   await expect(page.locator('.stage-window')).toHaveAttribute('data-device', 'mobile');
   await expect(page.locator('.stage-capture[aria-hidden=false] img')).toHaveAttribute('src', pattern);
   await expect.poll(async () => {
    const [frame, stage] = await Promise.all(['.stage-window', '.project-stage'].map(selector => page.locator(selector).boundingBox()));
    return frame!.y - stage!.y;
   }).toBeGreaterThanOrEqual(0);
   await page.getByRole('button', { name: 'Desktop', exact: true }).click();
   await expect(page.locator('.stage-window')).toHaveAttribute('data-device', 'desktop');
 }
});

test('TIDE explains the learned condition with the original vocabulary projection', async ({ page }) => {
 await page.goto('/research/tide/#trajectory-figure');
 const figure = page.locator('#trajectory-figure');
 await expect(figure.getByRole('row')).toHaveCount(4);
 for (const [model, word] of [['SD 1.5','niss'],['SD 2.0','ukip'],['SD 2.1','broom']]) {
   const row = figure.getByRole('row', {name: new RegExp(model)});
   await expect(row).toContainText(word);
 }
 await expect(figure.getByRole('link')).toHaveAttribute('href', /pdf#page=17$/);
 await expect(page.locator('img[src*="desk-guidance"]')).toHaveCount(0);
});
test('EPUB keeps the mobile device selected across all four actual panels', async ({page}) => {
 await page.setViewportSize({width: 390, height: 844});
 await page.goto('/projects/epub-toolkit/');
 for (const name of ['Merge','Output','Split','Inspect']) {
   await choosePreview(page,name);
   await expect(page.getByRole('button',{name:'Mobile',exact:true})).toHaveAttribute('aria-pressed','true');
   const visible = page.locator('.stage-capture[aria-hidden=false] img');
   await expect(visible).toHaveAttribute('src', new RegExp(name.toLowerCase()+'-mobile.webp$'));
   await expect.poll(() => visible.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(600);
 }
});
test('project return remembers the entry page after section navigation', async ({page}) => {
 for (const path of ['/','/projects/','/cv/']) {
   await page.goto(path);
   const entry=page.locator('main a[href="/projects/originmark/"]').first();
   await entry.click();
   await page.waitForURL('**/projects/originmark/');
   const back=page.locator('.work-back');
   await expect(back).toHaveAccessibleName('Back to ' + (path === '/' ? 'Home' : path === '/cv/' ? 'CV' : 'Projects'));
   await page.evaluate(() => {location.hash='architecture';});
   await back.click();
   await expect(page).toHaveURL(url => url.pathname===path);
 }
 await page.goto('about:blank');
 await page.goto('/projects/originmark/');
 await expect(page.locator('.work-back')).toHaveAttribute('href','/projects/');
});
test('old links and the static 404 resolve',async({page})=>{
 await page.goto('/about.html');await expect(page).toHaveURL(/\/cv\//);
 await page.goto('/#/research/tide');await expect(page).toHaveURL(/\/research\/tide/);
 const response=await page.goto('/this-page-does-not-exist/');expect(response?.status()).toBe(404);await expect(page.getByText('This address has no page.',{exact:false})).toBeVisible();
 await expect(page.getByRole('link', {name:'Return to the homepage'})).toHaveAttribute('href', '/');
 await page.getByRole('main').getByRole('button', {name:'Search site'}).click();
 await expect(page.getByRole('dialog').getByRole('combobox')).toBeFocused();
});
test('search and PDF dialogs have accessible names and controls',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Search site'}).click();let results=await new AxeBuilder({page}).withTags(wcag21AA).analyze();expect(results.violations).toEqual([]);
 await page.keyboard.press('Escape');await page.goto('/resources/');await page.getByRole('button',{name:'Preview Yihan Meng — Curriculum Vitae',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCSS('opacity','1');results=await new AxeBuilder({page}).withTags(wcag21AA).analyze();expect(results.violations).toEqual([]);
});
test('lab layout shift and largest contentful paint are recorded',async({page})=>{
 await page.addInitScript(()=>{const metrics={cls:0,lcp:0};(window as unknown as {labMetrics:typeof metrics}).labMetrics=metrics;new PerformanceObserver(list=>{for(const e of list.getEntries())if(!(e as PerformanceEntry&{hadRecentInput?:boolean}).hadRecentInput)metrics.cls+=(e as PerformanceEntry&{value:number}).value;}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(list=>{metrics.lcp=list.getEntries().at(-1)?.startTime??0;}).observe({type:'largest-contentful-paint',buffered:true});});
 await page.setViewportSize(sizes[0]);await page.goto('/');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(800);const metrics=await page.evaluate(()=>(window as unknown as {labMetrics:{cls:number;lcp:number}}).labMetrics);
 await fs.writeFile('docs/qa/lab-performance.json',JSON.stringify({environment:process.env.USE_STATIC_FIXTURE?'Local static export fixture, desktop, unthrottled. Not a field Core Web Vitals score.':'Local static export served over HTTP, desktop, unthrottled. Not a field Core Web Vitals score.',viewport:sizes[0],...metrics},null,2));expect(metrics.cls).toBeLessThan(.1);
});

test('each detail page keeps lab layout shift below 0.1 on desktop and mobile', async ({ page }) => {
 await page.addInitScript(() => {
  const shifts: { time: number; value: number }[] = [];
  Object.assign(window, { detailShifts: shifts });
  new PerformanceObserver(list => {
   for (const item of list.getEntries()) {
    const entry = item as PerformanceEntry & { hadRecentInput: boolean; value: number };
    if (!entry.hadRecentInput) shifts.push({ time: entry.startTime, value: entry.value });
   }
  }).observe({ type: 'layout-shift', buffered: true });
 });
 for (const size of [sizes[0], sizes[4]]) {
  await page.setViewportSize(size);
  for (const route of details) {
   await page.goto(route, { waitUntil: 'networkidle' });
   await page.evaluate(() => document.fonts.ready);
   const score = await page.evaluate(() => {
    const entries = (window as Window & { detailShifts?: { time: number; value: number }[] }).detailShifts ?? [];
    let best = 0, sum = 0, first = 0, last = 0;
    for (const entry of entries) {
     if (entry.time - last >= 1000 || entry.time - first >= 5000) {
      first = entry.time;
      sum = 0;
     }
     sum += entry.value;
     last = entry.time;
     best = Math.max(best, sum);
    }
    return best;
   });
   expect(score, route + ' at ' + size.width + 'px').toBeLessThan(0.1);
  }
 }
});

test('homepage presents research, the featured project, background and writing', async ({ page }) => {
 await page.goto('/');
 const sections = await page.locator('.ph-shell > section').evaluateAll(nodes => nodes.map(node => node.id));
 expect(sections).toEqual(['about-me', 'publications', 'projects', 'background', 'writing']);
 await expect(page.locator('#publications article')).toHaveCount(2);
 await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects/');
 await expect(page.locator('#projects').getByRole('link', { name: 'EPUB Toolkit', exact: true })).toHaveAttribute('href', '/projects/epub-toolkit/');
 const epub = page.locator('#projects [data-project="epub-toolkit"]');
 await expect(epub.getByRole('link', { name: 'Open the tool' })).toHaveAttribute('href', /lightweight_epub_merge_tool/);
 await epub.getByRole('button', { name: 'Split', exact: true }).click();
 await expect(epub.locator('img[aria-hidden="false"]')).toHaveAttribute('src', /epub-panel-split/);
 await epub.getByRole('button', { name: 'Merge', exact: true }).click();
 await expect(epub.locator('img[aria-hidden="false"]')).toHaveAttribute('src', /epub-panel-merge/);
 for (const title of ['OriginMark', 'Personal Agent']) {
  await expect(page.locator('#projects').getByRole('link', { name: title, exact: true })).toBeVisible();
 }
 await expect(page.locator('.portfolio-home')).not.toContainText(/scholarship/i);
 await expect(page.locator('#background').getByRole('heading', { name: 'Experience', exact: true })).toBeVisible();
});

test('mobile project showcases keep private repository links out of the page', async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 await page.goto('/projects/');
 for (const project of [
  { title: 'OriginMark', slug: 'originmark', tab: 'Verify', asset: 'originmark-verify' },
  { title: 'Personal Agent', slug: 'personal-agent', tab: 'Workflow editor', asset: 'agent-platform-workflow' },
 ]) {
  await page.getByRole('link', { name: project.title, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/projects/${project.slug}/$`));
  const detail = page.locator('.project-detail');
  if (project.slug === 'originmark') await expect(detail).toContainText('Source code is private.');
  await expect(detail.locator('a[href*="github.com"]:not([href^="https://github.com/earendil-works/pi/"])')).toHaveCount(0);
  if (project.slug === 'personal-agent') {
   await expect(detail.getByRole('group', { name: 'Choose preview' }).getByRole('button', { name: 'Member workspace' })).toBeVisible();
   await choosePreview(page, 'Agent editor');
   await expect(detail.locator('.stage-capture[aria-hidden="false"] img')).toHaveAttribute('src', /agent-platform-definition/);
  }
  await choosePreview(page, project.tab);
  await expect(detail.locator('.stage-capture[aria-hidden="false"] img')).toHaveAttribute('src', new RegExp(project.asset));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.goto('/projects/');
 }
 await page.getByRole('link', { name: 'EPUB Toolkit', exact: true }).click();
 await expect(page.locator('.project-detail').getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', /lightweight_epub_merge_tool/);
});
test('case studies expose anchored architecture, pipelines, and design decisions', async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 await page.goto('/projects/personal-agent/');
 const sections = page.getByRole('navigation', { name: 'Project sections' });
 await jumpToSection(page, 'Personal workspace and project runtime');
 await expect(page).toHaveURL(/#architecture$/);
 await expect(page.locator('#architecture').getByRole('heading', { level: 2 })).toBeInViewport();
 await jumpToSection(page, 'Durable workflow execution');
 await expect(page).toHaveURL(/#implementation$/);
 await expect(sections.locator('a[href="#implementation"]')).toHaveAttribute('aria-current', 'location');
 await expect(page.locator('#implementation #agent-checkpoint-pipeline')).toBeVisible();
 await expect(page.locator('.code-design')).toHaveCount(0);
 await jumpToSection(page, 'Delivery and permissions');
 await expect(page.locator('#decisions')).toContainText('requires fresh owner approval');
 await expect(sections.locator('a[href="#decisions"]')).toHaveAttribute('aria-current', 'location');
 await page.getByRole('navigation', { name: 'Adjacent works' }).getByRole('link', { name: /OriginMark/ }).click();
 await expect(page.locator('.case-project-reference').getByRole('link', { name: /TIDE/ })).toHaveAttribute('href', '/research/tide/');
 await page.goto('/projects/epub-toolkit/#implementation');
 await expect(page.locator('.epub-merge-record')).toBeVisible();
 expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('project architecture figures preserve their evidence on desktop and mobile', async ({ page }) => {
 for (const slug of ['epub-toolkit', 'originmark', 'personal-agent']) {
  await page.setViewportSize({ width:1280, height:900 });
  await page.goto(`/projects/${slug}/#architecture`);
  const figure = page.locator(`figure#${slug}-architecture`);
  const image = figure.locator('img');
  await expect(image).toHaveAttribute('src', /-landscape\.en\.svg$/);
  const desktopSrc = await image.getAttribute('src');
  await page.setViewportSize({ width:320, height:740 });
  await expect(image).toHaveAttribute('src', desktopSrc!);
  await figure.getByRole('button').click();
  const viewer = page.getByRole('dialog').locator('.paper-lightbox-viewport');
  await expect(viewer).toHaveAttribute('data-zoomed', 'true');
  await expect.poll(() => viewer.evaluate(el => el.scrollWidth)).toBeGreaterThanOrEqual(1080);
  await page.keyboard.press('Escape');
  await expect(figure.getByRole('button')).toBeFocused();
  const detail = page.locator('.subsystem-figure');
  await expect(detail).toHaveCount(slug === 'originmark' ? 2 : 1);
  for (const caption of await detail.locator('figcaption').all()) await expect(caption).not.toBeEmpty();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await jumpToSection(page, slug === 'originmark' ? 'Verification evidence and calibration' : slug === 'epub-toolkit' ? 'Cross-language round trips and format validation' : 'Delivery and permissions');
  await expect(page.locator('#decisions').getByRole('heading', { level: 2 })).toBeInViewport();
 }
});

test('standalone architecture diagrams preserve routing and lane ownership on a phone', async ({ page }) => {
 await page.setViewportSize({width: 320, height: 740});
 // SVG text runs have their own coordinate system. Playwright's WebKit
 // boundingBox may report (0,0) for text in a standalone SVG document.
 const textRun = (label: string) => page.getByText(label, {exact:true}).evaluate(node => {
   const text = node as unknown as SVGTextContentElement;
   const start = text.getStartPositionOfChar(0);
   const end = text.getEndPositionOfChar(text.getNumberOfChars() - 1);
   return {x: start.x, y: start.y, right: end.x};
 });
 for (const language of ['en', 'zh'] as const) {
  const zh = language === 'zh';
  await page.goto('/images/architecture/originmark-' + language + '-narrow.svg');
  for (const term of ['PostgreSQL', 'RabbitMQ', zh ? '对象存储' : 'Object store']) {
   await expect(page.getByText(term, {exact:true})).toBeVisible();
  }
  const native = await textRun(zh ? '原生计算' : 'Native compute');
  const model = await textRun(zh ? '模型推理' : 'Model inference');
  expect(Math.abs(native.y - model.y)).toBeLessThan(2);
  expect(native.right).toBeLessThan(model.x);
  await page.goto('/images/architecture/personal-agent-' + language + '-narrow.svg');
  for (const term of [zh ? '成员' : 'Member', zh ? '应用' : 'Application', zh ? '工作进程' : 'Worker', 'SQLite']) {
   await expect(page.getByText(term, {exact:true})).toBeVisible();
  }
  const run = await textRun(zh ? '运行记录' : 'Run');
  const checkpoint = await textRun(zh ? '检查点' : 'Checkpoint');
  expect(checkpoint.x).toBeGreaterThan(run.right);
  expect(Math.abs(checkpoint.y - run.y)).toBeLessThan(2);
 }
});

test('system and mechanism figures can be read inline without a separate diagram viewer', async ({page}) => {
 for (const [slug, selector] of [['originmark','#originmark-lease-recovery'],['epub-toolkit','#epub-compiler-pipeline'],['personal-agent','#agent-checkpoint-pipeline']]) {
  await page.goto('/projects/' + slug + '/');
  await expect(page.locator('#' + slug + '-architecture img')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const mechanism = page.locator(selector);
  await expect(mechanism.locator('figcaption')).toBeVisible();
  for (const width of [320,1280]) {
   await page.setViewportSize({width,height:800});
   const image = mechanism.locator('picture img');
   await image.scrollIntoViewIfNeeded();
   await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(200);
   expect(await image.evaluate(img => img.getBoundingClientRect().right)).toBeLessThanOrEqual(width);
  }
 }
});

test('project figures show paths, verdicts and run stages without a control', async ({ page }) => {
 await page.setViewportSize({ width: 1280, height: 900 });
 await page.goto('/projects/epub-toolkit/#implementation');
 const mapping = page.locator('#epub-compiler-pipeline');
 await expect(mapping.locator('img')).toHaveAttribute('src', /book-en.svg$/);
 await expect(mapping.locator('figcaption')).toContainText('two chapter documents');
 await page.setViewportSize({ width: 320, height: 750 });
 expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
 await expect(page.locator('#decisions')).toContainText('EPUBCheck');
 await page.emulateMedia({ reducedMotion: 'reduce' });
 await page.goto('/projects/originmark/#preview');
 const report = page.locator('#originmark-teapot-report');
 await expect(report.locator('figcaption')).toContainText('no C2PA credential');
 await expect(page.locator('#preview .stage-capture[aria-hidden=false] img')).toHaveAttribute('src', /originmark-generate/);

 await page.goto('/projects/personal-agent/#implementation');
 await expect(page.locator('#agent-checkpoint-pipeline img')).toHaveAttribute('src', /personal-agent-en.svg$/);
});

test('project detail switches real screens and expands the selected view',async({page})=>{
 await page.goto('/projects/epub-toolkit/');
 await choosePreview(page, 'Inspect');await expect(page.locator('.stage-capture[aria-hidden=false] img')).toHaveAttribute('src',/epub-panel-inspect/);await page.getByRole('button',{name:'Expand EPUB Toolkit inspect screenshot'}).click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByRole('dialog').getByRole('img')).toHaveAttribute('src',/epub-panel-inspect/);await page.keyboard.press('Escape');
 await choosePreview(page, 'Output');await expect(page.locator('.stage-capture[aria-hidden=false] img')).toHaveAttribute('src',/epub-panel-output/);
});


test('publication previews share a size and shift from two columns to a single reading column', async ({ page }) => {
 await page.goto('/');
 for (const width of [1440, 1024, 768, 620, 390, 320]) {
  await page.setViewportSize({ width, height: 900 });
  const portrait = (await page.locator('.ph-portrait').boundingBox())!;
  const column = (await page.locator('.ph-shell').boundingBox())!;
  const tide = (await page.getByTestId('research-card-tide').locator('.ph-preview').boundingBox())!;
  const sasbo = (await page.getByTestId('research-card-sasbo').locator('.ph-preview').boundingBox())!;
  expect(column.width).toBeLessThanOrEqual(816);
  expect(tide.x).toBeCloseTo(portrait.x, 0);
  expect(tide.width).toBeCloseTo(sasbo.width, 0);
  expect(tide.height).toBeCloseTo(sasbo.height, 0);
  expect(tide.height).toBeCloseTo((tide.width - 2) / 3, 0);
  if (width > 624) {
   expect(tide.y).toBeCloseTo(sasbo.y, 0);
   expect(sasbo.x - tide.x - tide.width).toBeGreaterThan(20);
  } else {
   expect(tide.x).toBeCloseTo(sasbo.x, 0);
   expect(sasbo.y).toBeGreaterThan(tide.y + tide.height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 }
});

test('the reader switches papers from a deep section and returns to its entry list', async ({ page }) => {
 await page.goto('/');
 await page.getByTestId('research-card-tide').getByRole('link', { name: /TIDE: Trajectory/ }).click();
 await expect(page.locator('.work-back')).toHaveAttribute('href', '/');
 const readingDocument = await page.evaluate(() => performance.timeOrigin);
 await jumpToSection(page, 'Verification by partial inversion');
 await expect(page.locator('#verification')).toBeInViewport();
 await expect(page.locator('html')).not.toHaveAttribute('data-section-jump', '');
 const picker = page.getByRole('button', { name: /switch publication/i });
 await expect(picker).toBeInViewport();
 await picker.focus();
 await page.keyboard.press('Enter');
 await expect(page.getByRole('menuitem', { name: /TIDE/ })).toHaveAttribute('aria-current', 'page');
 await page.keyboard.press('Escape');
 await expect(picker).toBeFocused();
 await picker.click();
 await page.getByRole('menuitem', { name: /SASBO/ }).click();
 await expect(page).toHaveURL(/research\/sasbo\/$/);
 await page.locator('.work-back').click();
 await expect(page).toHaveURL(/research\/tide\/\?from=home#verification$/);
 expect(await page.evaluate(() => performance.timeOrigin)).toBe(readingDocument);
 await expect(page.locator('#verification')).toBeInViewport();
 await page.locator('.work-back').click();
 await expect(page).toHaveURL(new URL('/', page.url()).href);
 await page.goto('/research/tide/');
 await page.locator('#work-picker-menu').click();
 await expect(page.locator('.work-catalogue')).toHaveAttribute('href', '/research/');
});

test('the mobile paper chooser opens from the bottom and keeps the entry route', async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 await page.goto('/research/tide/?from=home#verification');
 const picker = page.getByRole('button', { name: 'Switch paper', exact: true });
 await picker.click();
 const sheet = page.getByRole('dialog', { name: 'Papers' });
 await expect(sheet).toBeInViewport();
 await expect(sheet.getByRole('link', { name: /TIDE/ })).toHaveAttribute('aria-current', 'page');
 await expect.poll(async () => {
   const bounds = (await sheet.boundingBox())!;
   return Math.abs(844 - (bounds.y + bounds.height));
 }).toBeLessThan(16);
 await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 await expect(picker).toBeFocused();
 await picker.click();
 await sheet.getByRole('link', { name: /SASBO/ }).click();
 await expect(page).toHaveURL(/research\/sasbo\/$/);
 await expect(page.locator('.work-back')).toHaveAttribute('href', '/research/tide/?from=home#verification');
});

test('product poster stays composed and its interface has inner framing',async({page})=>{
 for(const width of [1440,820,768,620,504,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/projects/');await page.locator('.product-story').scrollIntoViewIfNeeded();await page.waitForTimeout(500);
  const room=await page.locator('.product-story').evaluate(stage=>{const s=stage.getBoundingClientRect();const frame=stage.querySelector('.poster-workspace')!;const f=frame.getBoundingClientRect();const r=stage.querySelector('.poster-result')!.getBoundingClientRect();return{left:f.left-s.left,right:s.right-f.right,top:f.top-s.top,bottom:s.bottom-f.bottom,resultBottom:s.bottom-r.bottom,padding:parseFloat(getComputedStyle(frame).paddingLeft)};});
  for(const gap of [room.left,room.right,room.top,room.bottom,room.resultBottom])expect(gap).toBeGreaterThanOrEqual(10);expect(room.padding).toBeGreaterThanOrEqual(14);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
});
test('language switch separates names and persists across pages and reloads', async ({ page }) => {
 await page.goto('/');
 await expect(page.getByRole('heading', { level: 1, name: 'Yihan Meng', exact: true })).toBeVisible();
 await page.getByRole('button', { name: 'Switch to Chinese' }).click();
 await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
 await expect(page.getByRole('heading', { level: 1, name: '蒙一涵', exact: true })).toBeVisible();
 await expect(page.locator('.portfolio-home')).not.toContainText('奖学金');

 await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '简历', exact: true }).click();
 await expect(page).toHaveURL(/\/cv\//);
 await expect(page.getByRole('heading', { level: 1, name: '蒙一涵', exact: true })).toBeVisible();
 await expect(page.locator('.resume-honors')).toContainText('校长奖学金');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
 await expect(page.getByRole('heading', { level: 1, name: '蒙一涵', exact: true })).toBeVisible();
 await page.getByRole('button', { name: /切换至英文/ }).click();
 await expect(page.locator('html')).toHaveAttribute('lang', 'en');
 await expect(page.getByRole('heading', { level: 1, name: 'Yihan Meng', exact: true })).toBeVisible();
});
test('navigation responds during loading and remains interruptible',async({page})=>{
 await page.setViewportSize(sizes[0]);
 let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve;});
 await page.route(/\/resources(?:[/.?]|$)/,async route=>{await gate;await route.fallback();});
 await page.goto('/research/');await page.evaluate(()=>document.fonts.ready);
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 const indicator=nav.locator('[data-slot=segmented-control-indicator]');
 await expect(indicator).toBeVisible();
 const before=(await indicator.boundingBox())!;
 await expect(nav.getByRole('link',{name:'Research',exact:true})).toHaveAttribute('aria-current','page');
 await nav.getByRole('link',{name:'Resources',exact:true}).evaluate(link=>{
  link.addEventListener('click',()=>{
   const frames:{t:number;x:number;y:number}[]=[];Object.assign(window,{navigationFrames:frames});const start=performance.now();
   function sample(){const {x,y,width}=document.querySelector('.site-rail [data-slot=segmented-control-indicator]')!.getBoundingClientRect();frames.push({t:performance.now()-start,x:x+width/2,y});if(performance.now()-start<450)requestAnimationFrame(sample);}
   requestAnimationFrame(sample);
  },{once:true});
 });
 await nav.getByRole('link',{name:'Resources',exact:true}).click();
 await expect(nav.getByRole('status').filter({hasText:'Opening…'})).toBeVisible();
 await page.waitForTimeout(100);
 await expect(page.getByRole('heading',{level:1,name:'Research',exact:true})).toBeVisible();await expect(nav.getByRole('link',{name:'Resources',exact:true})).toHaveAttribute('data-selected','true');
 const after=(await page.locator('.site-rail [data-slot=segmented-control-indicator]').boundingBox())!;const frames=await page.evaluate(()=>(window as unknown as {navigationFrames:{t:number;x:number;y:number}[]}).navigationFrames);
 expect(Math.max(...frames.map(f=>Math.abs(f.x-(before.x+before.width/2))))).toBeLessThan(1);expect(after.height).toBeGreaterThan(25);
 expect(frames.some(f=>f.y>before.y+3&&f.y<after.y-3)).toBeTruthy();expect(frames.find(f=>f.y>before.y+3)!.t).toBeLessThan(150);
 await expect(nav.getByRole('status').filter({hasText:'Choose another page to cancel.'})).toBeVisible({ timeout: 6500 });
 await nav.getByRole('link',{name:'Projects',exact:true}).click();
 await expect(page).toHaveURL(/\/projects\/$/);
 release();
 await expect(nav.getByRole('status').filter({hasText:'Opening…'})).toHaveCount(0);
 await page.unroute(/\/resources(?:[/.?]|$)/);
 for(const name of ['Writing','CV'])await nav.getByRole('link',{name,exact:true}).click();
 await expect(page).toHaveURL(/\/cv\/$/);await expect(nav.getByRole('link',{name:'CV',exact:true})).toHaveAttribute('aria-current','page');
 await page.goBack();await expect(page).not.toHaveURL(/\/cv\/$/);await expect(nav.locator('[data-selected=true]')).toHaveAttribute('aria-current','page');
});


test('a desktop screenshot exchange keeps its aperture stable and separates the moving plates', async ({ page }) => {
 await page.setViewportSize(sizes[0]);
 await page.goto('/projects/epub-toolkit/');
 const frame = page.locator('.stage-window');
 await frame.scrollIntoViewIfNeeded();
 await page.evaluate(() => document.fonts.ready);
 const before = await frame.boundingBox();
 const preview = page.getByRole('group', {name: 'Choose preview'});
 await preview.getByRole('button', {name: 'Output', exact: true}).click();
 const geometry = await frame.evaluate(node => {
   const pair = Array.from(node.querySelectorAll<HTMLElement>('[data-view]')).filter(plate =>
     plate.dataset.view === 'merge' || plate.dataset.view === 'output');
   for (const plate of pair) {
     const animation = plate.getAnimations()[0];
     if (!animation) throw Error('Expected both screenshots to take part in the exchange');
     animation.pause();
     animation.currentTime = 95;
   }
   const [outgoing, incoming] = pair.map(plate => plate.getBoundingClientRect());
   return { aperture: node.getBoundingClientRect().width, edgeGap: incoming.left - outgoing.right,
     widths: [outgoing.width, incoming.width] };
 });
 expect(geometry.aperture).toBeCloseTo(before!.width, 0);
 expect(Math.abs(geometry.edgeGap)).toBeLessThan(1);
 for (const width of geometry.widths) expect(width).toBeCloseTo(geometry.aperture, 0);
 for (const name of ['Merge', 'Split', 'Inspect']) {
   await preview.getByRole('button', {name, exact: true}).click();
 }
 await expect.poll(() => frame.evaluate(node => node.getAnimations({subtree:true}).length)).toBe(0);
 await expect(frame.locator('.stage-capture[aria-hidden=false] img')).toHaveAttribute('src', /epub-panel-inspect/);
 await expect(frame.locator('[aria-hidden=true]').first()).toHaveCSS('opacity', '0');
});

test('continuous viewport resize preserves the selected frame and stage bounds',async({page})=>{
 await page.setViewportSize(sizes[0]);await page.goto('/projects/epub-toolkit/');await choosePreview(page, 'Output');await page.waitForTimeout(600);
 for(const width of [1100,820,801,800,700,621,620,600,480,390,375,620,800,1280]){
  await page.setViewportSize({width,height:900});await page.waitForTimeout(45);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await expect(page.getByRole('group',{name:'Choose preview'}).getByRole('button',{name:'Output'})).toHaveAttribute('aria-pressed','true');
  const room=await page.locator('.stage-window').evaluate(frame=>{const box=frame.getBoundingClientRect();const picture=frame.querySelector('[aria-hidden=false]')!.getBoundingClientRect();return{left:picture.left-box.left,right:box.right-picture.right,top:picture.top-box.top,bottom:box.bottom-picture.bottom};});for(const gap of Object.values(room))expect(gap).toBeGreaterThanOrEqual(-1);
 }
});


test('SASBO opens from its three-panel preview', async ({ page }) => {
 await page.goto('/');
 const preview = page.getByTestId('research-card-sasbo').locator('.ph-preview');
 expect(await preview.locator('img').evaluateAll(images => images.map(img => img.getAttribute('src')))).toEqual(
   ['clean', 'attack', 'map'].map(panel => '/images/research-motion/sasbo-' + panel + '.webp'));
 await page.getByTestId('research-card-sasbo').getByRole('link', { name: /SASBO/ }).focus();
 await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/sasbo\/\?from=home$/);
});

test('comparison pills switch real scenes without styling the document', async ({ page }) => {
 await page.emulateMedia({ contrast: 'more' });
 await page.goto('/research/tide/#image-comparison');
 await expect(page.locator('#image-comparison img')).toHaveCount(4);
 await page.getByRole('group', { name: 'Image prompt' }).getByRole('button', { name: 'Interior' }).click();
 await expect(page.getByRole('img', { name: 'ROBIN · Interior' })).toHaveAttribute('src', /robin-interior\.webp$/);
 await expect(page.locator('#method h2')).toHaveCSS('filter', 'none');
 await expect(page.locator('[data-optical-target]')).toHaveCount(0);
});

test('reading rails clear the equations and narrow windows have one folded index', async ({ page }) => {
 await page.goto('/research/tide/#method');
 for (const width of [1440, 1216, 1215, 1024, 834, 768, 390, 320]) {
   await page.setViewportSize({ width, height: 800 });
   const equation = page.locator('.paper-equation').first();
   await equation.evaluate(el => scrollBy({ top: el.getBoundingClientRect().top - 110, behavior: 'instant' }));
   const eq = (await equation.boundingBox())!;
   const nav = page.locator('.article-section-nav');
   await expect(nav).toHaveCount(1);
   if (width >= 1216) {
     await expect(nav.getByRole('link').first()).toBeVisible();
     expect((await nav.boundingBox())!.x).toBeGreaterThan(eq.x + eq.width);
   } else {
     await expect(nav.getByRole('button', { name: 'Contents' })).toHaveAttribute('aria-expanded','false');
     const tools = (await page.locator('.reading-layout-tools').boundingBox())!;
     expect(tools.y + tools.height).toBeLessThanOrEqual(eq.y + 1);
   }
 }
});

test('preview lenses affect only the active artwork', async ({ page }) => {
 await page.goto('/');
 const epub = page.locator('.project-card-cover--epub');
 await epub.scrollIntoViewIfNeeded();
 await epub.getByRole('button', { name: 'Split', exact: true }).click();
 await expect(epub.locator('img[aria-hidden="false"]')).toHaveAttribute('data-optical-target', '');
 await expect(epub.locator('img[aria-hidden="true"]')).not.toHaveAttribute('data-optical-target', '');
 await expect(page.locator('[data-optical-target]:not([data-lens-source])')).toHaveCount(0);
});

test('scrubbing a glass preview commits on release and dragging away cancels', async ({ page }) => {
 await page.goto('/');
 const group = page.getByRole('group', { name: 'EPUB workflow preview' });
 const frame = page.locator('.project-card-cover--epub');
 await group.scrollIntoViewIfNeeded();
 const denoise = group.getByRole('button', { name: 'Merge' });
 const guide = group.getByRole('button', { name: 'Split' });
 const start = (await denoise.boundingBox())!, end = (await guide.boundingBox())!;
 const x = end.x + end.width / 2, y = end.y + end.height / 2;
 await denoise.click();
 for (const outside of [true, false]) {
   await page.mouse.move(start.x + start.width / 2, y);
   await page.mouse.down();
   await page.mouse.move(x, y, { steps: 8 });
   await expect(frame).toHaveAttribute('data-preview', 'merge');
   if (outside) await page.mouse.move(x, y + 80);
   await page.mouse.up();
   await expect(frame).toHaveAttribute('data-preview', outside ? 'merge' : 'split');
 }
 await page.emulateMedia({ reducedMotion: 'reduce' });
 await denoise.click();
 const indicator = group.locator('[data-slot="segmented-control-indicator"]');
 await expect.poll(async () => {
   const b = (await indicator.boundingBox())!;
   return Math.abs(b.x - start.x) + Math.abs(b.width - start.width);
 }).toBeLessThan(1);
 await expect(indicator).not.toHaveAttribute('data-lifted', '');
});

test('the first painted indicator is aligned and an edge grab follows the drag direction', async ({ page }) => {
 await page.addInitScript(() => {
   function observe() {
     const group = document.querySelector('.project-card-switcher');
     const thumb = group?.querySelector<HTMLElement>('[data-slot="segmented-control-indicator"]');
     const active = group?.querySelector('[aria-pressed=true]');
     if (!thumb || thumb.hidden || !active) { requestAnimationFrame(observe); return; }
     const a = active.getBoundingClientRect(), b = thumb.getBoundingClientRect();
     document.documentElement.dataset.firstIndicatorError = String(Math.abs((a.x + a.width / 2) - (b.x + b.width / 2)));
   }
   requestAnimationFrame(observe);
 });
 await page.goto('/');
 await expect.poll(async () => Number(await page.locator('html').getAttribute('data-first-indicator-error') ?? 'Infinity')).toBeLessThan(1);
 const group = page.locator('.project-card-switcher'), inject = group.getByRole('button', {name:'Merge'}), thumb = group.locator('[data-slot="segmented-control-indicator"]');
 await inject.click();
 const item = (await inject.boundingBox())!;
 const center = async () => {const box = (await thumb.boundingBox())!; return box.x + box.width / 2;};
 await expect.poll(async () => Math.abs(await center() - item.x - item.width/2)).toBeLessThan(.5);
 await page.mouse.move(item.x + 3, item.y + item.height/2);
 await page.mouse.down();
 await page.mouse.move(item.x + 11, item.y + item.height/2, {steps:2});
 await expect.poll(center).toBeGreaterThan(item.x + item.width/2 + 5);
 await page.mouse.up();
});

test('mobile project navigation keeps its glass within the control and remembers both preferences', async ({ page }) => {
 await page.setViewportSize({ width: 390, height: 844 });
 await page.emulateMedia({ colorScheme: 'dark' });
 await page.goto('/projects/personal-agent/');
 const contents = page.getByRole('navigation', { name: 'Project sections' });
 const width = (await contents.getByRole('button').boundingBox())!.width;
 await expect(contents).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
 expect((await contents.boundingBox())!.width).toBeCloseTo(width, 0);
 await page.getByRole('button', { name: 'More', exact: true }).click();
 const sheet = page.getByRole('dialog');
 await sheet.getByRole('group', { name: 'Language' }).getByRole('button', { name: '中文' }).click();
 await sheet.getByRole('group', { name: '外观' }).getByRole('button', { name: '浅色' }).click();
 await expect(page.locator('html')).toHaveClass(/light/);
 await page.reload();
 await page.getByRole('button', { name: '更多', exact: true }).click();
 await expect(sheet.getByRole('group', { name: '语言' }).getByRole('button', { name: '中文' })).toHaveAttribute('aria-pressed', 'true');
 const appearance = sheet.getByRole('group', { name: '外观' });
 await expect(appearance.getByRole('button', { name: '浅色' })).toHaveAttribute('aria-pressed', 'true');
 await expect(page.locator('html')).toHaveClass(/light/);
 await appearance.getByRole('button', { name: '跟随系统' }).click();
 await expect(appearance.getByRole('button', { name: '跟随系统' })).toHaveAttribute('aria-pressed', 'true');
 await expect(page.locator('html')).toHaveClass(/dark/);
 await sheet.getByRole('link', { name: '写作' }).click();
 await expect(page).toHaveURL(/\/writing\//);
 await expect(sheet).toHaveCount(0);
});

test('public project gallery offers separate editors in both languages', async ({ page }) => {
 await page.goto('/projects/personal-agent/');
 const article = page.locator('.project-detail');
 await expect(article.locator('.project-source-note')).toHaveCount(0);
 await expect(article).not.toContainText(/PRs?\s*#?\d+|开发预览|development preview|验收记录|regression fixture/i);
 await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /agent-platform-workspace\.webp$/);
 await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', /agent-platform-workspace\.webp$/);
 for (const [label, image] of [['Agent editor', 'definition'], ['Workflow editor', 'workflow'], ['Report', 'result']]) {
   await choosePreview(page, label);
   const selected = article.locator('.stage-capture[aria-hidden="false"] img');
   await expect(selected).toHaveAttribute('src', '/images/projects/agent-platform-' + image + '.webp');
   expect(await selected.evaluate(el => (el as HTMLImageElement).decode().then(() => true))).toBeTruthy();
 }
 await page.getByRole('button', { name: 'Switch to Chinese' }).click();
 await expect(article.getByRole('group', { name: '切换预览' }).getByRole('button', { name: '任务成果' })).toBeVisible();
});

test('print keeps each project architecture, walkthrough and decision visible', async ({ page }) => {
 await page.emulateMedia({ media: 'print' });
 for (const slug of ['epub-toolkit', 'originmark', 'personal-agent']) {
  await page.goto(`/projects/${slug}/`);
  for (const selector of ['.site-header', '.site-footer', '.work-reader-sticky', '.preview-dock', '.work-footer', '.remotion-timeline-bar', '.apple-visual-controls', '.struct-inspector-tabs']) {
   await expect(page.locator(selector).first()).toBeHidden();
  }
  for (const [selector, count] of [['.struct-arch-figure', 1], ['.struct-pipeline-figure', 1], [slug === 'originmark' ? '#originmark-teapot-report' : '#decisions', 1]] as const) {
   const elements = page.locator(selector);
   await expect(elements).toHaveCount(count);
   for (const element of await elements.all()) await expect(element).toBeVisible();
  }
  const widths = await page.evaluate(() => [document.querySelector('main')!.clientWidth, document.querySelector('article')!.clientWidth]);
  expect(widths[1]).toBe(widths[0]);
 }
});

test('printed research figures keep their composition and omit playback controls', async ({ page }) => {
 await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
 for (const slug of ['tide', 'sasbo', 'sparse-meta-learning']) {
  await page.goto('/research/' + slug + '/');
  const figure = page.locator(slug === 'tide' ? '#trajectory-figure figure' : slug === 'sasbo' ? '#mask-figure' : '#handoff-figure');
  await expect(figure.locator(slug === 'tide' ? 'table' : 'picture img')).toBeVisible();
  await expect(figure.getByRole('button')).toHaveCount(0);
  await expect(figure.locator('figcaption')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
 }
});

test('capture editorial figures at desktop reading width', async ({ page }) => {
 await page.setViewportSize(sizes[0]);
 await page.emulateMedia({ colorScheme: 'light' });
 for (const [route, id, file] of [
  ['research/tide', 'trajectory-figure', 'tide-manifold'],
  ['research/sasbo', 'mask-figure', 'sasbo-canvas'],
  ['research/sparse-meta-learning', 'handoff-figure', 'sam-canvas'],
  ['projects/originmark', 'originmark-architecture', 'originmark-flow'],
  ['projects/epub-toolkit', 'epub-toolkit-architecture', 'epub-flow'],
  ['projects/personal-agent', 'personal-agent-architecture', 'agent-flow'],
 ]) {
  await page.goto('/' + route + '/#' + id);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.locator('#' + id).screenshot({ path: 'docs/qa/screenshots/' + file + '-1440.png' });
 }
});

test('architecture documents connect every structural layer to a detailed view in both languages', async ({page}) => {
 for (const slug of ['originmark','epub-toolkit','personal-agent']) {
  await page.goto('/projects/' + slug + '/architecture/');
  const figure = page.locator('#' + slug + '-architecture');
  const document = page.locator('.atlas-document');
  await expect(document).toBeVisible();
  for (const language of ['en','zh']) {
   await page.evaluate(lang => localStorage.setItem('homepage-language',lang), language);
   await page.reload();
   await expect(page.locator('html')).toHaveAttribute('lang', language === 'zh' ? 'zh-Hans' : 'en');
   for (const link of await document.locator('.atlas-grid a, nav a').all()) {
    const href = await link.getAttribute('href');
    await expect(document.locator(href!)).toHaveCount(1);
   }
   await document.locator('.atlas-group-name a').first().click();
   const section = new URL(page.url()).hash;
   await expect(document.locator(section + ' h2')).toBeInViewport();
   for (const width of [320,768,1280]) {
    await page.setViewportSize({width,height:900});
    expect(await document.evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(width);
    if (width === 1280) {
     const rail = (await page.locator('.site-rail').boundingBox())!;
     const overview = (await document.locator('.atlas-overview').boundingBox())!;
     expect(overview.x).toBeGreaterThan(rail.x + rail.width);
    }
   }
  }
  await document.locator('.atlas-back').click();
  await expect(figure).toBeInViewport();
 }
});

test('the article keeps the original return destination after reading an inline mechanism', async ({page}) => {
 await page.goto('/cv/');
 await page.locator('main a[href="/projects/originmark/"]').first().click();
 await page.locator('#originmark-lease-recovery').scrollIntoViewIfNeeded();
 await page.locator('.work-back').click();
 await expect(page).toHaveURL(url => url.pathname === '/cv/');
});
