import { test, expect } from './fixtures';
import { papers, projects } from '../src/lib/content';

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
      await expect(article.locator('details, [data-slot="accordion"], [data-slot="collapsible"]')).toHaveCount(0);

      if (paper) {
        const order = ['h1', '.tide-byline', '.tide-affiliations', '.tide-venue', '.tide-paper-actions', '#overview', '#method', '#examples', '#discussion', '#technical-notes', '#abstract', '#citation'];
        let previous = -1;
        for (const selector of order) {
          const node = article.locator(selector);
          await expect(node).toBeVisible();
          const position = await node.evaluate(el => Array.from(el.closest('article')!.querySelectorAll('*')).indexOf(el));
          expect(position, entry.shortTitle + ' ' + selector).toBeGreaterThan(previous);
          previous = position;
        }
        await expect(article.locator('#abstract p[lang="en"]')).toHaveText(entry.abstract);
      } else {
        const sections = article.locator('.case-section');
        expect(await sections.count()).toBeGreaterThan(2);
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
  await expect(process.getByText('Denoising with the mark', { exact: true })).toBeVisible();
  await expect(process.getByRole('link', { name: 'Paper figure' })).toHaveAttribute('href', /tide-results-original/);
  await process.getByRole('button', { name: 'Read back' }).click();
  await expect(process.getByText('Read back to the write', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  })).toBeLessThanOrEqual(1);
  await process.getByRole('button', { name: 'Generate' }).click();
  await expect(process.getByText('Read back to the write', { exact: true })).toHaveCount(0);
  const sections = page.getByRole('navigation', { name: 'Paper sections' });
  await sections.getByRole('button').click();
  await page.getByRole('menuitem', { name: 'Reading after edits' }).click();
  await expect(page).toHaveURL(/#examples$/);
  await expect(page.locator('#examples').getByRole('combobox')).toBeVisible();
  await page.goto('/research/tide/#timing');
  await expect(page.locator('#examples #verification')).toBeInViewport();
});
