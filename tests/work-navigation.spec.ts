import { test, expect } from './fixtures';

test('papers and projects share the same reading controls with direct catalogue fallbacks', async ({ page }) => {
  for (const [kind, slugs] of [
    ['research', ['tide', 'sasbo', 'sparse-meta-learning']],
    ['projects', ['personal-agent', 'originmark', 'epub-toolkit']],
  ] as const) {
    for (const [i, slug] of slugs.entries()) {
      await page.goto('/' + kind + '/' + slug + '/');
      await expect(page.locator('.work-back')).toHaveAttribute('href', '/' + kind + '/');
      await expect(page.locator('.work-catalogue')).toHaveAttribute('href', '/' + kind + '/');
      await expect(page.locator('.work-reader-rail')).toHaveCount(1);
      await expect(page.locator('.work-picker:visible')).toHaveAccessibleName(kind === 'research' ? /^Papers · Switch publication/ : /^Projects · Switch project/);
      for (const [rel, other] of [['prev', slugs[i-1]], ['next', slugs[i+1]]] as const) {
        const footer = page.locator(`.work-footer a[rel="${rel}"]`);
        if (other) {
          await expect(footer).toHaveAttribute('href', '/' + kind + '/' + other + '/');
          await expect(footer.locator('strong')).not.toBeEmpty();
          await expect(page.locator(`.work-direction[rel="${rel}"]`)).toHaveAttribute('href', '/' + kind + '/' + other + '/');
        } else await expect(footer).toHaveCount(0);
      }
    }
  }
});

test('project footer and Back restore the original work, source focus and reading offset', async ({ page }) => {
  await page.goto('/projects/');
  const indexLink = page.locator('article[data-project=originmark] h2 a');
  await indexLink.click();
  const next = page.locator('.work-footer a[rel=next]');
  await next.focus();
  const y = (await next.boundingBox())!.y;
  await next.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EPUB Toolkit');
  await expect(page.locator('.work-back')).toHaveAttribute('href', '/projects/originmark/');
  await page.locator('.work-back').click();
  await expect(next).toBeFocused();
  await expect.poll(async () => Math.abs((await next.boundingBox())!.y - y)).toBeLessThan(6);
  await page.locator('.work-back').click();
  await expect(indexLink).toBeFocused();
  await page.goForward();
  await expect(page.locator('.work-back')).toHaveAttribute('href','/projects/');
});

test('mobile project picker preserves its originating work and catalogue link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/originmark/#architecture');
  const picker = page.getByRole('button', { name: /switch project/i });
  await picker.click();
  const sheet = page.getByRole('dialog', { name:'Projects' });
  await expect(sheet.getByRole('link', { name:/OriginMark/ })).toHaveAttribute('aria-current','page');
  await sheet.getByRole('link', { name:/Personal Agent/ }).click();
  await expect(page.locator('.work-back')).toHaveAttribute('href','/projects/originmark/#architecture');
  await expect(page.locator('.work-catalogue')).toHaveAttribute('href','/projects/');
  await page.goBack();
  await expect(picker).toBeFocused();
});

test('choosing the open project keeps its section and never adds history', async ({page}) => {
  await page.goto('/projects/originmark/#implementation');
  const before = await page.evaluate(() => ({ url: location.href, length: history.length }));
  await page.locator('.work-picker:visible').click();
  await page.locator('[data-work-picker][aria-current="page"]:visible').click();
  expect(await page.evaluate(() => ({ url: location.href, length: history.length }))).toEqual(before);
});

test('deep-link Back replaces the reader with the catalogue', async ({ page }) => {
  await page.goto('/writing/');
  await page.goto('/projects/originmark/');
  const depth = await page.evaluate(() => history.length);
  await page.locator('.work-back').click();
  await expect(page).toHaveURL(/\/projects\/$/);
  expect(await page.evaluate(() => history.length)).toBe(depth);
  await page.goBack();
  await expect(page).toHaveURL(/\/writing\/$/);
});

test('returning from a homepage project restores the actual home link and viewport', async ({page}) => {
  await page.goto('/');
  const entry = page.locator('main h3 a[href="/projects/originmark/"]');
  await entry.focus();
  await page.evaluate(() => document.fonts.ready);
  const before = await entry.boundingBox();
  await entry.press('Enter');
  await expect(page.locator('.work-back')).toHaveAttribute('href', '/');
  await page.reload();
  await page.locator('.work-back').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(entry).toBeFocused();
  await expect.poll(async () => Math.abs((await entry.boundingBox())!.y - before!.y)).toBeLessThan(6);
});
