import { expect, test } from './fixtures';

test('integrated publication plates stay static under keyboard focus and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/research/?view=list');
  const firstPlate = page.locator('.publication-row').first().locator('.publication-row-media img');
  await expect(firstPlate).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(firstPlate).toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.publication-row').first().hover();
  await expect(firstPlate).toHaveCSS('transform', 'none');
});
