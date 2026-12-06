import { test, expect } from './fixtures';

test.use({ viewport: { width: 320, height: 800 } });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('homepage-language', 'zh'));
});

test('Chinese paper introductions and citation targets remain accessible', async ({ page }) => {
  for (const slug of ['tide', 'sasbo', 'sparse-meta-learning']) {
    await page.goto(`/research/${slug}/`);
    const intro = page.locator('.paper-chinese-intro');
    await expect(intro).toBeVisible();
    await expect(intro.getByRole('link', { name: '阅读中文解读' })).toHaveAttribute('href', '#overview');
    const cite = page.locator('.tide-paper-actions a[href="#citation"]');
    const box = await cite.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await cite.focus();
    await expect(cite).toBeFocused();
    if (slug === 'tide') {
      const link = page.locator('.token-projection figcaption a');
      await expect(link).toHaveCSS('text-decoration-line', 'underline');
      await expect(page.locator('#image-comparison .figure-instruction')).toBeVisible();
    }
  }
});

test('home labels and project poster match their visible text', async ({ page }) => {
  await page.goto('/');
  const email = page.getByRole('button', { name: /^邮箱：复制邮件地址/ });
  await expect(email).toBeVisible();
  await expect(page.locator('.ph-note-meta').first()).toContainText('中文');
  await expect(page.locator('.ph-note-meta').first()).toContainText('新窗口');
  const title = page.getByTestId('research-card-tide').locator('h3 a');
  await title.focus();
  await expect(title).toBeFocused();
  expect(await page.getByTestId('research-card-tide').evaluate(el => getComputedStyle(el).outlineStyle)).toBe('solid');
  await page.goto('/projects/');
  await expect(page.locator('.poster-link')).toHaveAccessibleName(/合并结果/);
  await expect(page.getByText('在线工具 · 文件在本机处理')).toBeVisible();
});

test('project view explains unavailable mobile screenshots and architecture returns to case', async ({ page }) => {
  await page.goto('/projects/originmark/');
  const note = page.locator('.preview-device-note');
  const groups = page.getByRole('group', { name: '切换预览' });
  await expect(groups).toBeVisible();
  await expect(groups.getByRole('button')).toHaveCount(3);
  let unavailable = 0;
  for (const button of await groups.getByRole('button').all()) {
    await button.click();
    const mobile = page.getByRole('group', { name: '预览设备' }).getByRole('button', { name: '移动' });
    if (await mobile.isDisabled()) { unavailable++; await expect(note).toContainText('此场景仅有桌面截图'); }
    else await expect(note).toBeEmpty();
  }
  expect(unavailable).toBeGreaterThan(0);
  await page.goto('/projects/originmark/architecture/');
  await expect(page.locator('.atlas-back')).toHaveText(/返回\s*OriginMark\s*案例/);
  await expect(page.locator('.atlas-back')).toHaveAttribute('href', '/projects/originmark/#originmark-architecture');
});

test('research filter replaces results immediately with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/research/');
  await page.getByRole('button', { name: '图像水印', exact: true }).click();
  await expect(page.getByTestId('research-row-tide')).toBeVisible();
  await expect(page.getByTestId('research-row-sasbo')).toHaveCount(0);
  await expect(page.getByTestId('research-row-tide')).toHaveCSS('opacity', '1');
});
