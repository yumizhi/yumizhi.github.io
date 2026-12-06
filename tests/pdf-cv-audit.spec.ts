import { test, expect } from './fixtures';

for (const locale of ['en', 'zh'] as const) {
  for (const width of [320, 667]) {
    test(`PDF preview stays usable at ${width}×320 in ${locale}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 320 });
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
      await page.addInitScript(language => localStorage.setItem('homepage-language', language), locale);
      await page.goto('/resources/');
      const zh = locale === 'zh';
      const trigger = page.getByRole('button', { name: /^(预览|Preview) TIDE — NeurIPS 2026$/ });
      await trigger.click();
      const dialog = page.getByRole('dialog');
      const preview = dialog.getByRole('region', { name: zh ? '首页预览' : 'First-page preview' });
      expect((await preview.boundingBox())!.height).toBeGreaterThanOrEqual(112);

      await dialog.getByRole('button', { name: zh ? '放大预览' : 'Zoom preview' }).click();
      const fit = dialog.getByRole('button', { name: zh ? '恢复适宽' : 'Fit to width' });
      await expect(fit).toHaveAttribute('aria-pressed', 'true');
      await expect(preview).toHaveAccessibleDescription(zh ? /方向键/ : /arrow keys/);
      await expect.poll(() => preview.evaluate(el => el.scrollWidth - el.clientWidth)).toBeGreaterThan(0);
      await preview.focus();
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => preview.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      await expect(dialog.getByRole('heading')).toHaveText('TIDE — NeurIPS 2026');
      await fit.click();
      await expect(dialog.getByRole('button', { name: zh ? '放大预览' : 'Zoom preview' })).toHaveAttribute('aria-pressed', 'false');
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    });
  }
}

test('the Chinese CV keeps a readable date and immediate PDF download at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('homepage-language', 'zh'));
  await page.goto('/cv/');
  const date = page.locator('.cv-updated-pill').getByText('更新于', { exact: false });
  await expect(date).toBeVisible();
  await expect(date).toHaveCSS('font-family', /Noto Sans SC|PingFang SC/);
  await expect(date).not.toHaveCSS('font-family', /JetBrains Mono/);
  const download = page.getByRole('link', { name: '下载 PDF' });
  await expect(download).toBeInViewport();
  await expect(download).toHaveAttribute('href', /yihan-meng-cv-zh\.pdf$/);
  const sections = page.getByRole('button', { name: '章节与版式' });
  await expect(sections).toHaveAttribute('aria-expanded', 'false');
  await sections.click();
  await expect(page.getByRole('navigation', { name: '简历章节导航' })).toBeVisible();

  const paperLink = page.getByRole('link', { name: /^SASBO: Sparse Attack/ });
  await paperLink.evaluate(link => window.scrollTo(0, window.scrollY + link.getBoundingClientRect().top - 12));
  await paperLink.focus();
  await expect(paperLink).toBeFocused();
  await expect.poll(() => paperLink.evaluate(link => {
    const mastheadBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
    return link.getBoundingClientRect().top >= mastheadBottom;
  })).toBe(true);
  expect((await paperLink.boundingBox())!.height).toBeGreaterThanOrEqual(24);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('legacy About gives a bilingual link to the CV', async ({ page }) => {
    await page.goto('/about/');
    const link = page.getByRole('link', { name: /Continue to the CV.*前往简历/ });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/cv\/$/);
  });
});
