import { test, expect } from './fixtures';

test('integrated publication row plates remain stable on hover and keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/research/');
  const rows = page.locator('.publication-row');
  await expect(rows).toHaveCount(3);
  const target = rows.nth(1).locator('h2 a');
  const before = await target.boundingBox();
  for (const index of [1, 2, 0, 2, 1]) {
    await rows.nth(index).hover();
    const slug = await rows.nth(index).getAttribute('data-paper');
    await expect(rows.nth(index).locator('.publication-row-media img[data-shown=true]')).toHaveAttribute('data-slug', slug!);
  }
  await target.focus();
  await expect(rows.nth(1).locator('.publication-row-media img[data-shown=true]')).toHaveAttribute('data-slug', 'sasbo');
  await rows.last().locator('h2 a').focus();
  await expect(rows.last().locator('.publication-row-media img[data-shown=true]')).toHaveAttribute('data-slug', 'sparse-meta-learning');
  const after = await target.boundingBox();
  expect(after?.height).toEqual(before?.height);
});

test('filtered publication entries restore their view, title focus and relative scroll on return', async ({ page }) => {
  await page.goto('/research/');
  await page.getByRole('button', { name: 'Adversarial learning' }).click();
  const search = page.getByRole('textbox', { name: 'Search research' });
  await search.fill('SASBO');
  await page.getByRole('button', { name: 'Grid', exact: true }).click();
  const title = page.locator('[data-paper=sasbo] h2 a');
  await title.focus();
  await title.scrollIntoViewIfNeeded();
  const offset = (await title.boundingBox())!.y;
  const source = page.url();
  await title.click();
  await expect(page.locator('.editorial-paper h1')).toContainText('SASBO');
  await page.locator('.work-back').click();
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
    await expect(page.locator(`.publication-row[data-paper="${slug}"] .publication-row-media img[data-shown=true]`)).toHaveAttribute('data-slug', slug);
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
  await expect(page.locator('.work-back')).toHaveAttribute('href', '/research/');
  await expect(page.locator('body > [inert]')).toHaveCount(0);
});

test('switching works keeps the picker in place and never carries its label into the article', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/originmark/');
  const picker = page.locator('#work-picker-menu');
  const first = await picker.boundingBox();
  await picker.click();
  await page.evaluate(() => {
    document.body.dataset.detachedTitles = '';
    new MutationObserver(records => {
      for (const record of records) for (const added of record.addedNodes) {
        if (added instanceof HTMLDivElement && added.inert && added.style.position === 'fixed') {
          document.body.dataset.detachedTitles += added.textContent?.trim() || '';
        }
      }
    }).observe(document.body, { childList: true });
  });
  await page.locator('[data-work-picker][href="/projects/epub-toolkit/"]:visible').click();
  await expect(page.locator('main h1')).toContainText('EPUB Toolkit');
  await page.goBack();
  await expect(page.locator('main h1')).toContainText('OriginMark');
  expect(await picker.boundingBox()).toEqual(first);
  await expect(page.locator('body')).toHaveAttribute('data-detached-titles', '');
});

test('a catalogue title below the reading header cannot fly across the article introduction', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/');
  await page.evaluate(() => {
    document.body.dataset.titleOverlap = 'false';
    function sample() {
      const title = document.querySelector<HTMLElement>('[data-work-title-flight]');
      const copy = document.querySelector('.project-detail .hero-description');
      if (title && copy) {
        const text = title.getBoundingClientRect();
        const intro = copy.getBoundingClientRect();
        if (text.top < intro.bottom && text.bottom > intro.top && text.left < intro.right && text.right > intro.left) {
          document.body.dataset.titleOverlap = 'true';
        }
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await page.locator('article[data-project="originmark"] a[href^="/projects/originmark/"]').first().click();
  await expect(page.locator('.project-detail .hero-description')).toBeVisible();
  await page.waitForTimeout(400);
  await expect(page.locator('body')).toHaveAttribute('data-title-overlap', 'false');
});
