import { test, expect } from './fixtures';

test('dragging across unequal filter labels selects the label under the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/research/');
  const group = page.getByRole('group', { name: 'Filter research' });
  const buttons = group.getByRole('button');
  const lens = group.locator('[data-slot=segmented-control-indicator]');
  await expect(lens).toBeVisible();
  const start = (await buttons.first().boundingBox())!;
  const end = (await buttons.last().boundingBox())!;
  await page.mouse.move(start.x + 20, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + 12, end.y + end.height / 2, {steps: 10});
  await expect(lens).toHaveAttribute('data-lifted', '');
  await expect(buttons.first()).toHaveAttribute('aria-pressed','true');
  await page.mouse.up();
  await expect(buttons.last()).toHaveAttribute('aria-pressed','true');
  await expect(lens).not.toHaveAttribute('data-lifted','');
});

for (const width of [320,390,768]) {
  test('reading glass stays centred and leaves the chapter menu usable at '+width, async ({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto('/research/sasbo/');
    const bar=page.locator('.work-reader-rail');
    await expect.poll(()=>bar.evaluate(el=>getComputedStyle(el,'::before').backdropFilter)).toContain('url(');
    await page.evaluate(()=>scrollTo(0,400));
    const box=(await bar.boundingBox())!;
    expect(Math.abs(box.x+box.width/2-width/2)).toBeLessThan(1);
    expect(box.x).toBeGreaterThanOrEqual(7);
    await bar.locator('.toc-toggle').click();
    await expect(bar.locator('.toc-panel')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(bar.locator('.toc-panel')).toBeHidden();
  });
}

test('live search resizes through intermediate heights and restores the trigger', async ({page})=>{
  await page.goto('/');
  const trigger=page.locator('#site-search-trigger');
  await trigger.click();
  const input=page.getByRole('combobox').first();
  await expect(input).toBeFocused();
  await page.waitForTimeout(300);
  const heights=page.evaluate(()=>new Promise<number[]>(resolve=>{
    const values:number[]=[];
    const start=performance.now();
    function sample(){
      values.push(Math.round(document.querySelector('.site-command')!.getBoundingClientRect().height));
      if(performance.now()-start<650) requestAnimationFrame(sample);
      else resolve(values);
    }
    sample();
  }));
  await input.fill('EPUB Toolkit');
  const frames=await heights;
  expect(new Set(frames).size).toBeGreaterThan(3);
  expect(frames.at(-1)!).toBeLessThan(frames[0]);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
