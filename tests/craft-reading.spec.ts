import { expect, test } from './fixtures';

test('paper expansion can reverse immediately and returns focus without moving the page', async ({page})=>{
  await page.goto('/research/tide/');
  const opener=page.locator('#paper-feature .paper-feature-image');
  await opener.scrollIntoViewIfNeeded();
  const y=await page.evaluate(()=>scrollY);
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeAttached();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await expect(page.locator('.paper-image-flight')).toHaveCount(0);
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(4);
  await page.emulateMedia({reducedMotion:'reduce'});
  await opener.click();
  await expect(page.locator('.paper-image-flight')).toHaveCount(0);
  await expect(page.getByRole('dialog').getByRole('img')).toBeVisible();
});

for (const motion of ['reduce', 'no-preference'] as const) {
  test(`language changes preserve the current paragraph after font layout (${motion})`, async ({page})=>{
    await page.emulateMedia({reducedMotion:motion});
    await page.setViewportSize({width:1440,height:900});
    await page.goto('/projects/epub-toolkit/');
    await page.evaluate(()=>document.fonts.ready);
    const paragraph=page.locator('.case-prose p').nth(12);
    await paragraph.evaluate(node=>window.scrollBy({top:node.getBoundingClientRect().top-220,behavior:'instant'}));
    const before=(await paragraph.boundingBox())!.y;
    for (const [button, lang] of [[/Switch to Chinese/,'zh-Hans'], [/切换至英文/,'en']] as const) {
      await paragraph.evaluate(node => {
        const offsets = new Promise<number[]>(resolve => {
          window.addEventListener('click', () => {
            const positions: number[] = [];
            const start = performance.now();
            function sample() {
              // The timer runs after this frame's layout and ResizeObserver correction.
              setTimeout(() => {
                positions.push(node.getBoundingClientRect().top);
                if (performance.now() - start < 300) requestAnimationFrame(sample);
                else resolve(positions);
              });
            }
            requestAnimationFrame(sample);
          }, {once:true, capture:true});
        });
        Object.assign(window, { languageOffsets: offsets });
      });
      await page.getByRole('button',{name:button}).click();
      await expect(page.locator('html')).toHaveAttribute('lang',lang);
      await page.evaluate(async()=>{await new Promise(requestAnimationFrame);await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});
      expect(Math.abs((await paragraph.boundingBox())!.y-before)).toBeLessThan(3);
      const offsets = await page.evaluate(() =>
        (window as Window & { languageOffsets?: Promise<number[]> }).languageOffsets ?? []
      );
      expect(offsets.length).toBeGreaterThan(1);
      expect(Math.max(...offsets.map(top => Math.abs(top - before)))).toBeLessThan(12);
    }
  });
}

test('citation text stays available when the system clipboard rejects a copy',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new DOMException('Permission denied','NotAllowedError')}}}));
  await page.goto('/');
  await page.getByRole('button',{name:'Cite TIDE'}).click();
  const dialog=page.getByRole('dialog',{name:'Cite TIDE'});
  await dialog.getByRole('button',{name:'Copy'}).click();
  await expect(page.getByText(/Clipboard unavailable/)).toBeVisible();
  await expect(dialog.getByRole('tabpanel')).toContainText('@inproceedings');
});

test('mobile poster stays visible while the full-resolution original loads',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  let release!: () => void;
  const held = new Promise<void>(resolve => {release = resolve});
  await page.route('**/images/tide-paper/poster.webp', async route => {await held; await route.continue()});
  try {
    await page.goto('/research/tide/',{waitUntil:'domcontentloaded'});
    const opener=page.locator('#paper-feature .paper-feature-image');
    await expect.poll(()=>opener.locator('img').evaluate((img:HTMLImageElement)=>img.complete && img.currentSrc)).toMatch(/poster-800\.webp$/);
    await opener.click();
    const large=page.locator('.paper-lightbox-viewport img');
    await expect(large).toHaveAttribute('src',/poster-800\.webp$/);
    release();
    await expect(large).toHaveAttribute('src',/\/poster\.webp$/);
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  } finally {release()}
});

test('reopening during a closing flight settles without a ghost or hidden image', async ({page}) => {
  await page.goto('/research/tide/');
  const opener = page.locator('#paper-feature .paper-feature-image');
  await opener.scrollIntoViewIfNeeded();
  await opener.click();
  await page.waitForTimeout(60);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(40);
  await opener.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await expect.poll(() => page.locator('.paper-image-flight').count()).toBe(0);
  await expect(opener.locator('img')).toBeVisible();
  await expect(page.locator('body > [inert]')).toHaveCount(0);
});

test('mobile navigation stays actionable while reading and expands on reversal or keyboard focus', async ({page}) => {
  await page.setViewportSize({width:390, height:844});
  await page.goto('/research/');
  const header = page.locator('.site-header');
  await expect(header.getByRole('link',{name:'Research',exact:true})).toHaveAttribute('aria-current','page');
  const move = (top: number) => page.evaluate(async y => {
    scrollTo({top:y, behavior:'instant'});
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  }, top);

  const rail=header.locator('.header-inner');
  const width=()=>rail.evaluate(el=>el.getBoundingClientRect().width);
  const full=await width();
  await move(180);
  await expect.poll(width).toBeLessThan(full - 60);
  await expect(header.getByRole('button',{name:'Search site',exact:true})).toBeInViewport();
  await move(176);
  await expect.poll(width).toBeLessThan(full - 60);
  await move(125);
  await expect.poll(width).toBeCloseTo(full,0);
  await move(220);
  await expect.poll(width).toBeLessThan(full - 60);
  await header.getByRole('link', {name:'Research', exact:true}).focus();
  await expect.poll(width).toBeCloseTo(full,0);

  await page.goto('/research/tide/');
  await move(400);
  await expect(page.locator('.work-reader-sticky')).toBeInViewport();
  await expect(header).toBeHidden();
});
