import { expect, test } from './fixtures';

for (const route of ['/research/tide/', '/research/sasbo/', '/research/sparse-meta-learning/',
  '/projects/personal-agent/', '/projects/originmark/', '/projects/epub-toolkit/',
  '/projects/personal-agent/architecture/', '/projects/originmark/architecture/', '/projects/epub-toolkit/architecture/']) {
  test('right-hand contents stays beside the reading column on ' + route, async ({ page }) => {
    await page.setViewportSize({width: 1440, height: 800});
    await page.goto(route);
    const nav = page.locator('.article-section-nav');
    await expect(nav).toHaveCount(1);
    await expect(nav.getByText('On this page', {exact:true})).toBeVisible();
    const links = nav.getByRole('link');
    const middle = links.nth(Math.floor(await links.count() / 2));
    const href = (await middle.getAttribute('href'))!;
    await page.locator(href).evaluate(target => target.scrollIntoView({behavior:'instant'}));
    await expect(middle).toHaveAttribute('aria-current','location');
    const before = (await nav.boundingBox())!;
    await page.evaluate(() => scrollBy({top: 180, behavior:'instant'}));
    const after = (await nav.boundingBox())!;
    expect(after.y).toBeGreaterThanOrEqual(0);
    expect(Math.abs(after.y - before.y)).toBeLessThan(2);
    expect(after.x + after.width).toBeLessThanOrEqual(1440);
    const art = page.locator('.technical-figure, .paper-equation, .atlas-overview').first();
    const rect = await art.boundingBox();
    if (rect) expect(after.x).toBeGreaterThan(rect.x + rect.width);
  });
}

test('the position marker moves inside a chapter and the final section remains reachable on a short screen', async ({page}) => {
  await page.setViewportSize({width:1280,height:400});
  await page.goto('/research/tide/');
  const nav=page.locator('.article-section-nav');
  const method=nav.locator('[href="#method"]');
  await page.locator('#method').evaluate(node=>node.scrollIntoView({behavior:'instant'}));
  await expect(method).toHaveAttribute('aria-current','location');
  await nav.getByRole('button', { name: /^Contents/ }).click();
  const marker=()=>nav.locator('ol').evaluate(el=>parseFloat(el.style.getPropertyValue('--toc-position')));
  await expect.poll(marker).toBeGreaterThan(0);
  const first=await marker();
  await page.evaluate(()=>scrollBy({top:220,behavior:'instant'}));
  await expect.poll(marker).toBeGreaterThan(first);
  await expect(method).toHaveAttribute('aria-current','location');
  await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  const last=nav.getByRole('link').last();
  await expect(last).toHaveAttribute('aria-current','location');
  await expect(last).toBeInViewport();
});

test('nearby anchors scroll over several frames and react to wheel input', async ({page}) => {
  await page.setViewportSize({width:1440,height:800});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/research/tide/');
  const link = page.locator('.article-section-nav [href="#method"]');
  const target = page.locator('#method');
  const destination = await target.evaluate(node => {
    node.scrollIntoView({behavior:'instant'});
    return scrollY;
  });
  const from = destination - 180;
  await page.evaluate(top => scrollTo({top, behavior:'instant'}), from);
  const frames = await link.evaluate(node => new Promise<number[]>(resolve => {
    node.addEventListener('click', () => {
      const positions: number[] = [];
      const start = performance.now();
      function sample() {
        positions.push(scrollY);
        if (performance.now() - start < 240) requestAnimationFrame(sample);
        else resolve(positions);
      }
      requestAnimationFrame(sample);
    }, {once:true});
    (node as HTMLElement).click();
  }));
  expect(new Set(frames.filter(y => y > from + 5 && y < destination - 5)).size).toBeGreaterThan(1);
  expect(Math.abs(frames.at(-1)! - destination)).toBeLessThan(2);
  await expect(target).toBeFocused();
  await expect(page).toHaveURL(/#method$/);

  await page.evaluate(top => scrollTo({top, behavior:'instant'}), from);
  await link.evaluate(node => {
    (node as HTMLElement).click();
    requestAnimationFrame(() => requestAnimationFrame(() => window.dispatchEvent(new WheelEvent('wheel'))));
  });
  await page.waitForTimeout(220);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(destination - 10);
});

test('Cite moves the reading column to the fragment and preserves focus', async ({page}) => {
  await page.setViewportSize({width:1440,height:800});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/research/tide/');
  const link = page.locator('.article-section-nav [href="#citation"]');
  const target = page.locator('#citation');
  const frames = await target.evaluate(node => {
    document.querySelector<HTMLAnchorElement>('.tide-paper-actions a[href="#citation"]')!.click();
    return new Promise<number[]>(resolve => {
      const positions: number[] = [];
      function sample() {
        positions.push(Math.round(node.getBoundingClientRect().top));
        if (document.documentElement.hasAttribute('data-section-jump')) requestAnimationFrame(sample);
        else resolve(positions);
      }
      requestAnimationFrame(sample);
    });
  });
  expect(new Set(frames.filter(y => y < 800 && y > frames.at(-1)! + 2)).size).toBeGreaterThan(1);
  await expect(target).toBeInViewport();
  await expect(page).toHaveURL(/#citation$/);
  await expect(target).toBeFocused();
  await expect(link).toHaveAttribute('aria-current','location');
});

test('compact contents supports keyboard, direct fragments and Back',async({page})=>{
  await page.setViewportSize({width:390,height:700});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/research/tide/#method');
  const nav=page.locator('.article-section-nav');
  const toggle=nav.getByRole('button',{name:'Contents'});
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await toggle.focus();
  await page.keyboard.press('Enter');
  const first=nav.getByRole('link',{name:'Abstract'});
  await expect(first).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(nav.getByRole('link').nth(1)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await toggle.click();
  await expect(nav.locator('[href="#method"]')).toHaveAttribute('aria-current','location');
  const panel=(await nav.locator('.toc-panel').boundingBox())!;
  expect(panel.x).toBeGreaterThanOrEqual(0);
  expect(panel.x+panel.width).toBeLessThanOrEqual(390);
  await first.click();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(page).toHaveURL(/#abstract$/);
  await expect(page.locator('#abstract')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/#method$/);
  await toggle.click();
  await expect(nav.locator('[href="#method"]')).toHaveAttribute('aria-current','location');
});
