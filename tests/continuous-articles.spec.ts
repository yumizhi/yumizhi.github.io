import { test, expect } from './fixtures';
import { papers, projects } from '../src/lib/content';
import { projectHeaders } from '../src/lib/project-chapters';

for (const language of ['en', 'zh'] as const) {
  test(`all six articles read continuously in ${language}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const renderErrors: string[] = [];
    page.on('pageerror', error => renderErrors.push(error.message));
    await page.addInitScript(lang => localStorage.setItem('homepage-language', lang), language);
    for (const entry of [...papers, ...projects]) {
      const paper = 'abstract' in entry;
      await page.goto(`/${paper ? 'research' : 'projects'}/${entry.slug}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      const article = page.locator(paper ? '.editorial-paper' : '.project-detail');
      await expect(article.locator('details, [data-slot="accordion"]')).toHaveCount(0);

      if (paper) {
        const order = ['h1', '.tide-byline', '.paper-affiliation-trigger', '.tide-paper-actions', '#overview', '#method', '#verification', '#abstract', ...(entry.slug === 'tide' ? ['#paper-feature'] : []), '#citation'];
        await expect(article.locator('#key-results, #technical-notes')).toHaveCount(0);
        await expect(article.locator('#paper-feature')).toHaveCount(entry.slug === 'tide' ? 1 : 0);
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
        expect(await sections.evaluateAll(nodes => nodes.map(node => node.id))).toEqual(['preview', 'architecture', 'implementation', 'decisions']);
        await expect(article.locator('.project-spec-strip > div')).toHaveCount(4);
        await expect(article.locator('.project-spec-strip dd')).toHaveText([String(entry.year), ...projectHeaders[entry.slug].specs.map(spec => spec[language])], { useInnerText: true });
        await expect(article.locator('.project-spec-strip + #preview .project-demo')).toBeVisible();
        await expect(article.locator('#decisions .case-decision')).toHaveCount(4);
        await expect(article.locator('.case-flow [data-case-step]')).toHaveCount(3);
        await expect(article.locator('.struct-arch-figure')).toHaveCount(1);
        await expect(article.locator('.struct-pipeline-figure')).toHaveCount(1);
        await expect(article.locator('.code-design, pre')).toHaveCount(0);
        expect(await article.locator('.case-prose p').count()).toBeGreaterThanOrEqual(10);
        if (language === 'zh') {
          for (const selector of ['.system-tree button', '.layer-note p[data-selected=true]', '.subsystem-path li h4']) {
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

test('SASBO and SAM expose theoretical mechanism analysis and interactive mathematical schematics without benchmark tables', async ({ page }) => {
  await page.goto('/research/sasbo/');
  await expect(page.locator('.sparse-count-figure, .sparse-amplitude-figure, table')).toHaveCount(0);
  const armSchematic = page.locator('#sasbo-arm-intervals');
  await expect(armSchematic).toBeVisible();
  const tabs = armSchematic.locator('.ped-tab');
  await expect(tabs).toHaveCount(3);
  await tabs.nth(2).click();
  await expect(tabs.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(armSchematic).toContainText('M⁻ = M⁺ = 1');
  await expect(page.locator('#verification')).toContainText('Why Exact Binary Gates Avoid the Shrinkage Bias');

  await page.goto('/research/sparse-meta-learning/');
  await expect(page.locator('.sam-transfer, table')).toHaveCount(0);
  const pixelSchematic = page.locator('#sam-pixel-paradox');
  await expect(pixelSchematic).toBeVisible();
  await expect(pixelSchematic).toContainText('S_A = 2aε − ε²');
  await expect(pixelSchematic).toContainText('S_B = 3ε²');
  await expect(page.locator('#verification')).toContainText('First-Order Taylor Analysis of the Held-Out Query Step');
});

test('TIDE’s article and prior links reach the same write and verification story', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/research/tide/#timing-study');
  const process = page.locator('#trajectory-figure');
  await expect(process.locator('canvas.apple-visual-canvas')).toBeVisible();
  for (const [name, direction] of [['Read back', 'read'], ['Generate', 'generate']]) {
    await process.getByRole('button', { name, exact: true }).click();
    await expect(process.locator('.tide-field')).toHaveAttribute('data-direction', direction);
  }
  const sections = page.getByRole('navigation', { name: 'Paper sections' });
  await sections.getByRole('button').click();
  await page.getByRole('menuitem', { name: 'Empirical Verification & Scope' }).click();
  await expect(page).toHaveURL(/#verification$/);
  await expect(page.locator('#verification').getByRole('group', { name: 'Image edit' })).toBeVisible();
  await page.goto('/research/tide/#timing');
  await expect(page.locator('#timing')).toBeInViewport();
});

test('desktop research captions share the same baseline', async ({ page }) => {
  await page.setViewportSize({width:1440, height:900});
  await page.goto('/research/');
  await page.evaluate(() => document.fonts.ready);
  const captions = page.locator('[data-paper=sasbo] .research-caption, [data-paper=sparse-meta-learning] .research-caption');
  const positions = await captions.evaluateAll(nodes => nodes.map(e => e.getBoundingClientRect().top));
  expect(positions).toHaveLength(2);
  expect(positions[1]).toBe(positions[0]);
});

test('desktop figures and prose share both column edges', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [route, shell, targets] of [
    ['/research/tide/', '.paper-body-grid', '.tide-prose, #trajectory-figure'],
    ['/projects/originmark/', '.project-detail', '.case-prose, #originmark-architecture, #originmark-media-pipeline'],
  ]) {
    await page.goto(route);
    const column = (await page.locator(shell).boundingBox())!;
    for (const selector of targets.split(', ')) {
      const blocks = await page.locator(selector).all();
      expect(blocks.length).toBeGreaterThan(0);
      for (const block of blocks) {
        const box = (await block.boundingBox())!;
        expect(Math.abs(box.x - column.x), selector).toBeLessThanOrEqual(1.5);
        expect(Math.abs(box.width - column.width), selector).toBeLessThanOrEqual(1.5);
      }
    }
  }
});

test('paper examples expose the selected operating point and the pixel crossover', async ({ page }) => {
  await page.goto('/research/tide/#tide-tau-explorer');
  const timing = page.locator('#tide-tau-explorer');
  await timing.getByRole('button').last().click();
  await expect(timing.locator('[aria-live]')).toContainText('27.1%');
  await expect(timing.locator('[aria-live]')).toContainText('93%');
  await page.goto('/research/sparse-meta-learning/#sam-pixel-paradox');
  const example = page.locator('#sam-pixel-paradox');
  const amplitude = example.getByRole('slider');
  await amplitude.focus();
  await amplitude.press('Home');
  for (let i = 0; i < 10; i++) await amplitude.press('ArrowRight');
  await expect(example.locator('[aria-live]')).toContainText('A = B');
  await amplitude.press('End');
  await expect(example.locator('[aria-live]')).toContainText('A > B');
});
