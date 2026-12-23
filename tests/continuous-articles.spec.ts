import { test, expect } from './fixtures';
import { papers, projects } from '../src/lib/content';
import { projectArticles, projectHeaders } from '../src/lib/project-chapters';

for (const language of ['en', 'zh'] as const) {
  test(`all six articles read continuously in ${language}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const renderErrors: string[] = [];
    page.on('pageerror', error => renderErrors.push(error.message));
    await page.addInitScript(lang => localStorage.setItem('homepage-language', lang), language);
    for (const entry of [...papers, ...projects]) {
      const paper = 'abstract' in entry;
      await page.goto(`/${paper ? 'research' : 'projects'}/${entry.slug}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', language === 'zh' ? 'zh-Hans' : 'en');
      const article = page.locator(paper ? '.editorial-paper' : '.project-detail');
      await expect(article.locator('details, [data-slot="accordion"]')).toHaveCount(0);

      if (paper) {
        const order = ['h1', '.tide-byline', '.paper-affiliation-trigger', '.tide-paper-actions', '#paper-feature', '#abstract', '#overview', '#method', '#verification', '#citation'];
        await expect(article.locator('#key-results, #technical-notes')).toHaveCount(0);
        await expect(article.locator('#paper-feature')).toHaveCount(1);
        let previous = -1;
        for (const selector of order) {
          const node = article.locator(selector);
          await expect(node).toBeVisible();
          const position = await node.evaluate(el => Array.from(el.closest('article')!.querySelectorAll('*')).indexOf(el));
          expect(position, entry.shortTitle + ' ' + selector).toBeGreaterThan(previous);
          previous = position;
        }
        await expect(article.locator('#abstract p[lang="en"]')).toHaveText(entry.abstract);
        await expect(article.locator('.tide-paper-actions .tide-venue')).toBeVisible();
        const affiliations = article.locator('.paper-affiliation-trigger');
        await expect(affiliations).toHaveAttribute('aria-expanded', 'false');
        await expect(article.locator('.tide-affiliations')).toBeHidden();
        await affiliations.click();
        await expect(affiliations).toHaveAttribute('aria-expanded', 'true');
        await expect(article.locator('.tide-affiliations')).toBeVisible();
        await affiliations.click();
        await expect(article.locator('.tide-affiliations')).toBeHidden();
      } else {
        const sections = article.locator('.case-section');
        expect(await sections.evaluateAll(nodes => nodes.map(node => node.id))).toEqual(projectArticles[entry.slug].map(section => section.id));
        await expect(article.locator('.project-spec-strip > div')).toHaveCount(4);
        await expect(article.locator('.project-spec-strip dd')).toHaveText([String(entry.year), ...projectHeaders[entry.slug].specs.map(spec => spec[language])], { useInnerText: true });
        const previewSection = entry.slug === 'originmark' ? 'preview' : entry.slug === 'epub-toolkit' ? 'book-workspace' : 'studio';
        await expect(article.locator('#'+previewSection+' .project-demo')).toBeVisible();
        if (entry.slug === 'originmark') {
          for (const id of ['originmark-architecture', 'originmark-artifact-lineage', 'originmark-signed-release', 'originmark-lease-recovery']) {
            await expect(article.locator('#' + id + ' img')).toBeVisible();
          }
          await expect(article.locator('#preview')).toContainText(language === 'zh' ? '变换实验' : 'Experiment');
          await expect(article.locator('#decisions #originmark-teapot-report')).toBeVisible();
        } else {
          if (entry.slug === 'epub-toolkit') await expect(article.locator('#decisions')).toContainText('EPUBCheck');
          else await expect(article.locator('#decisions')).toContainText(language === 'zh' ? '回执' : 'receipt');
          await expect(article.locator(entry.slug === 'epub-toolkit' ? '#epub-record-fields' : '#agent-host-deployment')).toBeVisible();
        }
        await expect(article.locator('.struct-arch-figure')).toHaveCount(1);
        await expect(article.locator('.struct-pipeline-figure')).toHaveCount(1);
        await expect(article.locator('.code-design, pre')).toHaveCount(0);
        expect(await article.locator('.case-prose p').count()).toBeGreaterThanOrEqual(10);
        if (language === 'zh') {
          const selectors = ['.struct-arch-figure figcaption', '.struct-pipeline-figure figcaption'];
          if (await article.locator('.subsystem-figure').count() > 0) selectors.push('.subsystem-figure h4');
          for (const selector of selectors) {
            const labels = article.locator(selector);
            expect(await labels.count()).toBeGreaterThan(0);
            for (const label of await labels.all()) {
              await expect(label).toContainText(/[\u4e00-\u9fff]/, { useInnerText: true });
            }
          }
        }
        for (const section of await sections.all()) {
          await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
        }
      }
    }
    expect(renderErrors).toEqual([]);
  });
}

test('paper mechanisms remain readable without motion or playback controls', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [slug, id] of [['tide', 'trajectory-figure'], ['sasbo', 'paper-feature'], ['sparse-meta-learning', 'handoff-figure']]) {
    await page.goto('/research/' + slug + '/#' + id);
    const figure = page.locator('#' + id);
    await expect(figure.locator(slug === 'sasbo' ? 'img' : 'table')).toBeVisible();
    if (slug === 'sasbo') {
      await expect(figure.locator('button:not(.paper-feature-image)')).toHaveCount(0);
    } else {
      await expect(figure.locator('figcaption')).toBeVisible();
      await expect(figure.getByRole('button')).toHaveCount(0);
    }
    await expect(page.locator('#method .paper-equation').first()).toBeVisible();
    await expect(page.locator('#method, #verification').filter({ hasText: /27.1%|64.3%|144.21/ })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test('desktop research captions share the same baseline', async ({ page }) => {
  await page.setViewportSize({width:1440, height:900});
  await page.goto('/research/?view=grid');
  await page.locator('.research-grid').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const captions = page.locator('[data-paper=sasbo] .research-caption, [data-paper=sparse-meta-learning] .research-caption');
  const positions = await captions.evaluateAll(nodes => nodes.map(e => e.getBoundingClientRect().top));
  expect(positions).toHaveLength(2);
  expect(positions[1]).toBe(positions[0]);
});

test('desktop reading blocks use the leading grid line and a bounded prose measure', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [route, shell, targets] of [
    ['/research/tide/', '.paper-body-grid', '.tide-prose, #trajectory-figure'],
    ['/projects/originmark/', '.project-detail', '.case-prose, #originmark-media-pipeline'],
  ]) {
    await page.goto(route);
    const column = (await page.locator(shell).boundingBox())!;
    for (const selector of targets.split(', ')) {
      const blocks = await page.locator(selector).all();
      expect(blocks.length).toBeGreaterThan(0);
      for (const block of blocks) {
        const box = (await block.boundingBox())!;
        expect(Math.abs(box.x - column.x), selector).toBeLessThanOrEqual(1.5);
        expect(box.width, selector).toBeCloseTo(Math.min(720, column.width), 0);
      }
    }
  }
});

test('supplied artboards follow the article language and use the wider desktop figure measure', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [slug, count] of [['originmark', 4], ['personal-agent', 3], ['epub-toolkit', 2]] as const) {
    await page.goto('/projects/' + slug + '/');
    const figures = page.locator('figure.technical-figure');
    await expect(figures).toHaveCount(count);
    for (const lang of ['en', 'zh']) {
      await page.evaluate(value => localStorage.setItem('homepage-language', value), lang);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', lang === 'zh' ? 'zh-Hans' : 'en');
      // Exercise a reserved scrollbar gutter alongside the default platform layout.
      if (lang === 'zh') await page.addStyleTag({content:'html{scrollbar-gutter:stable}::-webkit-scrollbar{width:15px}'});
      for (const figure of await figures.all()) {
        const img = figure.locator('img');
        await expect(img).toHaveAttribute('src', new RegExp('\\.' + lang + '\\.svg$'));
        const bounds = (await img.boundingBox())!;
        const toc = (await page.locator('.article-section-nav').boundingBox())!;
        expect(bounds.width).toBeCloseTo(928, 0);
        expect(toc.x - (bounds.x + bounds.width)).toBeGreaterThanOrEqual(12);
        expect(toc.x + toc.width).toBeLessThanOrEqual(1440 - 16);
        // The artwork expands around the reading grid. A classic scrollbar
        // reserves space outside that grid on platforms without overlay scrollbars.
        const grid = (await page.locator('article.project-detail').boundingBox())!;
        expect(Math.abs(bounds.x + bounds.width / 2 - (grid.x + grid.width / 2))).toBeLessThanOrEqual(1);
      }
    }
  }
});

test('method posters load at their intrinsic aspect ratios and legacy figure links resolve', async ({ page }) => {
  for (const [slug, legacy] of [
    ['tide', ['timing-study', 'tide-tau-explorer', 'hyperparameters']],
    ['sasbo', ['sasbo-arm-intervals']],
    ['sparse-meta-learning', ['sam-pixel-paradox']],
  ] as const) {
    await page.goto('/research/' + slug + '/');
    const poster = page.locator('#paper-feature img');
    await expect.poll(() => poster.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    const dimensions = await poster.evaluate((img: HTMLImageElement) => ({
      displayed: img.clientWidth / img.clientHeight,
      decoded: img.naturalWidth / img.naturalHeight,
    }));
    expect(dimensions.displayed).toBeCloseTo(dimensions.decoded, 2);
    await page.locator('#paper-feature button').first().click();
    await expect.poll(() => page.locator('.paper-lightbox-viewport img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(1000);
    await page.keyboard.press('Escape');
    for (const anchor of legacy) {
      await page.evaluate(id => { location.hash = id; }, anchor);
      await expect(page.locator('#' + anchor)).toBeInViewport();
    }
  }
});
