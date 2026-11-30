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
        const order = ['h1', '.tide-byline', '.paper-affiliation-trigger', '.tide-paper-actions', '#paper-feature', '#abstract', '#key-results', '#overview', '#method', '#examples', '#discussion', '#technical-notes', '#citation'];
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
        for (const section of await sections.all()) {
          await expect(section.getByRole('heading', { level: 2 })).toBeVisible();
        }
      }
    }
    expect(renderErrors).toEqual([]);
  });
}

test('SASBO distinguishes coordinate counts from attack success rates', async ({ page }) => {
  await page.goto('/research/sasbo/');
  const figure = page.locator('.sparse-count-figure');
  await expect(figure.locator('figcaption')).toContainText('100% success');
  const table = figure.getByRole('table', { name: /Tables 1 and 3/ });
  await expect(table.getByRole('row', { name: /SASBO/ })).toContainText('14.88');
  await expect(table.getByRole('row', { name: /SparseFool/ })).toContainText('—');
  await expect(table.locator('tbody')).not.toContainText('%');
});

test('TIDE’s article and prior links reach the same write and verification story', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/research/tide/#timing-study');
  const process = page.locator('#trajectory-figure');
  await expect(process.getByRole('button', { name: /Noise/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(process.getByRole('link', { name: /Paper output/ })).toHaveAttribute('href', /tide-results-original/);
  await process.getByRole('button', { name: 'Read back' }).click();
  await expect(process.getByRole('button', { name: /Null-prompt inversion/ })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  })).toBeLessThanOrEqual(1);
  await process.getByRole('button', { name: 'Generate' }).click();
  await expect(process.getByRole('button', { name: /Orthogonal guidance/ })).toHaveAttribute('aria-pressed', 'true');
  const sections = page.getByRole('navigation', { name: 'Paper sections' });
  await sections.getByRole('button').click();
  await page.getByRole('menuitem', { name: 'Reading after edits' }).click();
  await expect(page).toHaveURL(/#examples$/);
  await expect(page.locator('#examples').getByRole('group', { name: 'Image edit' })).toBeVisible();
  await page.goto('/research/tide/#timing');
  await expect(page.locator('#examples #verification')).toBeInViewport();
});

test('SASBO aligns the same coordinate in the mask, amplitude and applied changes', async ({ page }) => {
  await page.goto('/research/sasbo/#method');
  const matrix = page.locator('.coordinate-equation');
  await matrix.getByRole('button', { name: 'E[2,2] = 2' }).hover();
  await expect(matrix.locator('[data-coordinate-active="true"]')).toHaveCount(3);
  await expect(page.locator('.coordinate-readout')).toHaveText(/M\[2,2\] · E\[2,2\] = δ\[2,2\]1 · \(2\) = 2/);
  await matrix.getByRole('button', { name: 'E[2,2] = 2' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(matrix.getByRole('button', { name: 'E[2,3] = 1' })).toBeFocused();
  await expect(page.locator('.coordinate-readout')).toContainText('0 · (1) = 0');
});
