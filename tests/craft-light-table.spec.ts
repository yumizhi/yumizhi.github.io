import { expect, test } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

const materials = [
  { id: 'street', title: 'Street scene', source: '/research/tide/#image-comparison' },
  { id: 'dog', title: 'Where pixels change', source: '/research/sasbo/#sasbo-pixel-inspector' },
  { id: 'book', title: 'Light and Shade', source: '/projects/epub-toolkit/#epub-compiler-pipeline' },
];

test('enlarged plates preserve their source links and dismiss with Escape', async ({ page }) => {
  await page.goto('/resources/#light-table');
  const table = page.locator('#light-table');
  await expect(table).not.toHaveAttribute('open');
  await table.locator('summary').click();
  for (const item of materials) {
    const trigger = table.getByRole('button', { name: 'Enlarge ' + item.title, exact: true });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const plate = table.locator('#light-table-' + item.id);
    await expect(plate).toBeVisible();
    if (item.id !== 'book') {
      const thumbnail = await trigger.locator('..').locator('img').first().boundingBox();
      const enlarged = await plate.locator('img').first().boundingBox();
      expect(enlarged!.width).toBeGreaterThan(thumbnail!.width);
    }
    await expect(plate.getByRole('link').first()).toHaveAttribute('href', new RegExp(item.source + '$'));
    await page.keyboard.press('Escape');
    await expect(plate).toBeHidden();
    await expect(trigger).toBeFocused();
    const url = new URL(item.source, page.url());
    const result = await page.request.get(url.pathname);
    expect(result.ok()).toBe(true);
    expect(await result.text()).toContain('id="' + url.hash.slice(1) + '"');
  }
});

for (const colorScheme of ['light', 'dark'] as const) {
  test('expanded contact sheet and viewer meet accessibility checks in ' + colorScheme, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/resources/');
    const table = page.locator('#light-table');
    await table.locator('summary').click();
    const labelsFit = await table.locator('.lt-item > .lt-frame .lt-diptych > div > span').evaluateAll(labels =>
      labels.every(label => label.getBoundingClientRect().bottom <= label.closest('.lt-frame')!.getBoundingClientRect().bottom)
    );
    expect(labelsFit).toBe(true);
    const scan = () => new AxeBuilder({ page }).include('#light-table').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect((await scan()).violations).toEqual([]);
    await table.getByRole('button', { name: 'Enlarge Where pixels change' }).click();
    const panel = table.locator('#light-table-dog');
    await expect(panel).toBeVisible();
    const rect = await panel.boundingBox();
    const viewport = page.viewportSize()!;
    expect(rect!.x).toBeGreaterThanOrEqual(0);
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(viewport.width);
    expect(rect!.y + rect!.height).toBeLessThanOrEqual(viewport.height);
    expect((await scan()).violations).toEqual([]);
    await panel.getByRole('button', { name: 'Close enlarged view' }).click();
    await expect(panel).toBeHidden();
  });
}

test('every thumbnail and its labels fit on either side of the layout breakpoint', async ({ page }) => {
  await page.goto('/resources/#light-table');
  const table = page.locator('#light-table');
  await table.locator('summary').click();
  for (const width of [320, 375, 680, 681, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    const clipped = await table.locator('.lt-item > .lt-frame').evaluateAll(frames =>
      frames.flatMap(frame => {
        const bounds = frame.getBoundingClientRect();
        const artwork = frame.firstElementChild!.getBoundingClientRect();
        return artwork.top < bounds.top || artwork.bottom > bounds.bottom ? [frame.className] : [];
      })
    );
    expect(clipped, 'Thumbnails at ' + width + 'px').toEqual([]);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('opens the sheet and the sample contents with a working book download', async ({ page }) => {
    await page.goto('/resources/#light-table');
    const table = page.locator('#light-table');
    await table.locator('summary').click();
    await expect(table.locator('figcaption')).toHaveCount(3);
    await table.getByRole('button', { name: 'Enlarge Light and Shade' }).click();
    const book = table.locator('#light-table-book');
    await expect(book).toBeVisible();
    await expect(book.locator('dt')).toHaveText(['Light · 光', 'Shade · 影']);
    const download = book.getByRole('link', { name: 'Download the EPUB' });
    expect((await page.request.get((await download.getAttribute('href'))!)).ok()).toBe(true);
    await book.getByRole('button', { name: 'Close enlarged view' }).click();
    await expect(book).toBeHidden();
  });
});
