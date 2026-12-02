import { test, expect } from './fixtures';

test('the publication margin follows keyboard and mouse without moving the list', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/research/');
  const rows = page.locator('.publication-row');
  const margin = page.locator('.publication-margin');
  await expect(rows).toHaveCount(3);
  const target = rows.nth(1).locator('h2 a');
  const before = await target.boundingBox();
  for (const index of [1, 2, 0, 2, 1]) {
    await rows.nth(index).hover();
    const slug = await rows.nth(index).getAttribute('data-paper');
    await expect(margin.locator('img[data-shown=true]')).toHaveAttribute('data-slug', slug!);
  }
  await target.focus();
  await page.keyboard.press('Escape');
  await expect(margin.locator('figure')).toHaveAttribute('data-visible', 'false');
  await rows.last().locator('h2 a').focus();
  await expect(margin.locator('img[data-shown=true]')).toHaveAttribute('data-slug', 'sparse-meta-learning');
  const after = await target.boundingBox();
  expect(after?.height).toEqual(before?.height);
});

test('filtered publication entries restore their view, title focus and relative scroll on return', async ({ page }) => {
  await page.goto('/research/');
  await page.getByRole('button', { name: 'Adversarial learning' }).click();
  const search = page.getByRole('textbox', { name: 'Search research' });
  await search.fill('SASBO');
  await page.getByRole('button', { name: 'Grid view' }).click();
  const title = page.locator('[data-paper=sasbo] h2 a');
  await title.focus();
  await title.scrollIntoViewIfNeeded();
  const offset = (await title.boundingBox())!.y;
  const source = page.url();
  await title.click();
  await expect(page.locator('.editorial-paper h1')).toContainText('SASBO');
  await page.locator('.paper-masthead-back').click();
  await expect(page).toHaveURL(source);
  await expect(search).toHaveValue('SASBO');
  await expect(title).toBeFocused();
  await expect.poll(async () => Math.abs((await title.boundingBox())!.y - offset)).toBeLessThan(6);
  await page.goForward();
  await expect(page.locator('.editorial-paper h1')).toContainText('SASBO');
  await page.goBack();
  await expect(title).toBeFocused();
});

test('a second navigation interrupts the title and plate without intercepting input', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/research/');
  for (const slug of ['tide', 'sasbo', 'sparse-meta-learning']) {
    const link = page.locator(`.publication-row[data-paper="${slug}"] h2 a`);
    await link.focus();
    await expect(page.locator('.publication-margin img[data-shown=true]')).toHaveAttribute('data-slug', slug);
    await link.press('Enter');
    await expect(page.locator(`.editorial-paper[data-study="${slug}"]`)).toBeAttached();
    await page.goBack();
    await expect(link).toBeFocused();
  }
  await expect(page.locator('body > [inert]')).toHaveCount(0);
});

test('a directly opened publication retains its catalogue link and has no shared source', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/research/sasbo/');
  await expect(page.locator('.paper-masthead-back')).toHaveAttribute('href', '/research/');
  await expect(page.locator('body > [inert]')).toHaveCount(0);
});
