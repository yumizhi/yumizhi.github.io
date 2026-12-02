import { test, expect } from './fixtures';

test('an in-paper citation anchor keeps the exact catalogue entry and its active title', async ({ page }) => {
  const source = '/research/?q=SASBO&view=list#catalogue';
  await page.goto(source);
  await page.locator('[data-research-ready=true]').waitFor();
  const title = page.locator('.publication-row h2 a');
  await title.focus();
  await title.press('Enter');
  await expect(page.locator('.editorial-paper h1')).toBeFocused();
  await page.locator('.tide-paper-actions [href="#citation"]').click();
  await expect(page).toHaveURL(/#citation$/);
  const back = page.locator('.paper-masthead-back');
  await expect(back).toHaveAttribute('href', source);
  await back.click();
  await expect(title).toBeFocused();
  expect(new URL(page.url()).pathname + new URL(page.url()).search + new URL(page.url()).hash).toEqual(source);
  await page.goForward();
  await expect(page).toHaveURL(/\/research\/sasbo\/$/);
});

test('searching the same paper gets a distinct focus and history origin', async ({ page }) => {
  await page.goto('/research/?q=SASBO');
  await page.locator('[data-research-ready=true]').waitFor();
  const title = page.locator('.publication-row h2 a');
  await title.click();
  await expect(page.locator('.editorial-paper')).toBeAttached();
  await page.goBack();
  await expect(title).toBeFocused();
  const search = page.getByRole('button', { name: 'Search site' });
  await search.click();
  await page.getByRole('combobox').fill('SASBO');
  await page.getByRole('option', { name: /^SASBO:/ }).first().click();
  await expect(page.locator('.editorial-paper h1')).toBeFocused();
  await expect(page.locator('body > [inert]')).toHaveCount(0);
  await page.goBack();
  await expect(search).toBeFocused();
  await expect(page.getByRole('textbox', { name: 'Search research' })).toHaveValue('SASBO');
});

test('homepage modified links open separately and reduced-motion reading preserves its source', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#publications');
  const homeTitle = page.locator('#home-sasbo-title a');
  const popup = context.waitForEvent('page');
  await homeTitle.click({ modifiers: ['ControlOrMeta'] });
  const tab = await popup;
  await expect(tab).toHaveURL(/\/research\/sasbo\/\?from=home/);
  await tab.close();
  await expect(page).toHaveURL(/\/#publications$/);
  expect(await page.evaluate(() => history.state?.publicationEntry)).toBeFalsy();
  await homeTitle.focus();
  await homeTitle.press('Enter');
  await expect(page.locator('.editorial-paper h1')).toBeFocused();
  await expect(page.locator('body > [inert]')).toHaveCount(0);
  await page.locator('.paper-masthead-back').click();
  await expect(homeTitle).toBeFocused();
  await expect(page).toHaveURL(/\/#publications$/);
});
