import { expect, test } from './fixtures';

test('the research margin releases its pointer position on keyboard input and reduced motion', async ({ page }) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/research/?view=list');
  const material = page.locator('.material-publication');
  const row = page.locator('.publication-row').first();
  await row.hover();
  await expect(material).toHaveAttribute('data-lit', '');
  await page.keyboard.press('Tab');
  await expect(material).not.toHaveAttribute('data-lit', '');
  await page.emulateMedia({reducedMotion: 'reduce'});
  await row.hover({position: {x: 20, y: 20}});
  await expect(material).toBeHidden();
  await expect(material).not.toHaveAttribute('data-lit', '');
});
