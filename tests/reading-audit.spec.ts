import { test, expect } from './fixtures';

test('mobile home puts the study text before the image and attachments', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const study = page.getByTestId('research-card-tide');
  const header = study.locator('.ph-study-header');
  const image = study.locator('.ph-study-media');
  const actions = study.locator('.publication-actions');
  const [h, i, a] = await Promise.all([header.boundingBox(), image.boundingBox(), actions.boundingBox()]);
  expect(h!.y + h!.height).toBeLessThanOrEqual(i!.y);
  expect(i!.y + i!.height).toBeLessThanOrEqual(a!.y);
  const title = header.getByRole('link');
  await title.focus();
  await page.keyboard.press('Tab');
  await expect(actions.getByRole('link', { name: 'PDF', exact: true })).toBeFocused();
});

test('research views retain file actions and visible keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/research/');
  for (const view of ['Grid', 'List']) {
    await page.getByRole('button', { name: view, exact: true }).click();
    const paper = view === 'Grid' ? page.getByTestId('research-card-tide') : page.getByTestId('research-row-tide');
    const title = paper.getByRole('link', { name: /TIDE: Trajectory/ });
    const pdf = paper.getByRole('link', { name: 'PDF', exact: true });
    await expect(pdf).toBeVisible();
    await title.focus();
    // List view has an Abstract button before PDF; grid moves directly to PDF.
    if (view === 'List') await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(pdf).toBeFocused();
    expect(await pdf.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none');
  }
});

test('contents identifies the current section where space permits', async ({ page }) => {
  for (const route of ['/research/tide/', '/projects/originmark/']) {
    await page.setViewportSize({ width: 820, height: 844 });
    await page.goto(route);
    const nav = page.locator('.article-section-nav');
    await expect(nav.locator('.toc-current')).toBeVisible();
    await expect(nav.locator('.toc-current')).not.toBeEmpty();
    await page.setViewportSize({ width: 320, height: 844 });
    await expect(nav.locator('.toc-label')).toBeVisible();
    await expect(nav.locator('.toc-current')).toBeHidden();
  }
});

test('changing OriginMark views keeps the expand button in place on a phone', async ({page}) => {
  await page.setViewportSize({width:320,height:740});
  await page.goto('/projects/originmark/');
  const dock = page.locator('.preview-dock');
  const expand = dock.locator('.preview-expand');
  const position = () => expand.evaluate(el => [(el as HTMLElement).offsetLeft, (el as HTMLElement).offsetTop]);
  const before = await position();
  await dock.getByRole('button', {name:'Workspace',exact:true}).click();
  await expect(dock.getByRole('button',{name:'Mobile',exact:true})).toBeEnabled();
  await expect.poll(position).toEqual(before);
  await dock.getByRole('button',{name:'Verify',exact:true}).click();
  await expect(dock.getByRole('button',{name:'Mobile',exact:true})).toBeDisabled();
  await expect.poll(position).toEqual(before);
});
