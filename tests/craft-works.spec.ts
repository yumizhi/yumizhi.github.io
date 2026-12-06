import { test, expect } from './fixtures';

test('sampled pixels follow mouse, keyboard, plate selection and boundaries', async ({ page }) => {
  await page.goto('/research/sasbo/#sasbo-pixel-inspector');
  const figure = page.locator('#sasbo-pixel-inspector');
  const picker = figure.locator('.sasbo-picker');
  const x = figure.getByRole('spinbutton', { name: 'x coordinate' });
  const y = figure.getByRole('spinbutton', { name: 'y coordinate' });
  await picker.scrollIntoViewIfNeeded();
  await expect(figure.locator('output').last()).toHaveText(/\d+ · \d+ · \d+/);
  await x.fill('228');
  await y.fill('172');
  const pixels = await figure.locator('.sasbo-picker img').evaluateAll(images =>
    Promise.all(images.map(async node => {
      const source = new Image();
      source.src = (node as HTMLImageElement).src;
      await source.decode();
      const canvas = document.createElement('canvas');
      canvas.width = source.naturalWidth;
      canvas.height = source.naturalHeight;
      const context = canvas.getContext('2d')!;
      context.drawImage(source, 0, 0);
      return Array.from(context.getImageData(228, 172, 1, 1).data);
    }))
  );
  expect(pixels.map(pixel => pixel[3])).toEqual([255, 255, 255]);
  await expect(figure.locator('output')).toHaveText(pixels.map(pixel => pixel.slice(0, 3).join(' · ')));
  await picker.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(x).toHaveValue('227');
  await figure.getByRole('button', { name: 'Support map' }).click();
  await expect(figure.locator('.sasbo-picker img:visible')).toHaveAttribute('src', /sasbo-map.webp/);
  await expect(x).toHaveValue('227');
  await picker.scrollIntoViewIfNeeded();
  const box = (await picker.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 8, box.y - 4, { steps: 4 });
  await page.mouse.up();
  await expect(x).toHaveValue('467');
  await expect(y).toHaveValue('0');
  await picker.focus();
  await page.keyboard.press('ArrowUp');
  await expect(y).toHaveValue('0');
});

test('SAM keeps the six held-out models and their two paper conditions visible', async ({ page }) => {
  await page.goto('/research/sparse-meta-learning/#sam-transfer');
  const comparison = page.locator('#sam-transfer');
  await expect(comparison.locator('tbody tr')).toHaveCount(6);
  await expect(comparison.getByRole('row', { name: /ResNet50/ })).toContainText('48.5%');
  await expect(comparison.getByRole('row', { name: /MnasNet1_0/ })).toContainText('24.6%');
  await expect(comparison.getByRole('link')).toHaveAttribute('href', /\.pdf#page=6$/);
});

for (const [project, first, second] of [
  ['personal-agent', 'Member workspace', 'Agent editor'],
  ['originmark', 'Generate', 'Verify'],
  ['epub-toolkit', 'Merge', 'Output'],
]) {
  test(project + ' expanded gallery switches without losing the selected view or keyboard focus', async ({ page }) => {
    await page.goto('/projects/' + project + '/');
    const stage = page.locator('.project-demo');
    const expand = stage.locator('.preview-expand');
    await stage.getByRole('button', { name: first, exact: true }).click();
    await expand.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Next screenshot' }).click();
    await expect(dialog).toHaveAccessibleName(new RegExp(second));
    await page.keyboard.press('ArrowLeft');
    await expect(dialog).toHaveAccessibleName(new RegExp(first));
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(expand).toBeFocused();
    await expect(stage.getByRole('button', { name: second, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expand.click();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });
}

test.describe('touch input', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('a touch selects the same plate coordinates as the keyboard readout', async ({ page }) => {
    await page.goto('/research/sasbo/#sasbo-pixel-inspector');
    const picker = page.locator('.sasbo-picker');
    await picker.scrollIntoViewIfNeeded();
    const box = (await picker.boundingBox())!;
    const px = Math.floor(box.x + box.width / 3);
    const py = Math.floor(box.y + box.height / 2);
    await page.touchscreen.tap(px, py);
    await expect(page.getByRole('spinbutton', { name: 'x coordinate' })).toHaveValue(String(Math.floor((px - box.x) * 468 / box.width)));
    await expect(page.getByRole('spinbutton', { name: 'y coordinate' })).toHaveValue(String(Math.floor((py - box.y) * 468 / box.height)));
  });
});
