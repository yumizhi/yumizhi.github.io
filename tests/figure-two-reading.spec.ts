import {test,expect} from './fixtures';

test('a reader can interrupt the wipe, examine the matched crop, and return to the paper plate',async({page})=>{
  await page.goto('/research/tide/#image-comparison');
  const figure=page.locator('#image-comparison');
  await figure.getByRole('button',{name:'Inspect pair'}).click();
  const range=figure.getByRole('slider');
  await expect(range).toBeVisible();
  await figure.getByRole('combobox').selectOption('tree');
  await expect(figure.locator('.pair-aperture img').first()).toHaveAttribute('src',/tree-street/);
  await figure.getByRole('button',{name:'Crossing'}).click();
  for(const detail of await figure.locator('.pair-crops svg').all()) await expect(detail).toHaveAttribute('viewBox','55 154 66 66');
  await range.focus();await page.keyboard.press('Home');await expect(range).toHaveValue('0');
  await page.keyboard.press('End');await expect(range).toHaveValue('100');
  await figure.getByRole('button',{name:'Sweep across image'}).click();
  await expect.poll(async()=>Number(await range.inputValue())).toBeLessThan(95);
  await figure.getByRole('button',{name:'Pause'}).click();
  const paused=await range.inputValue();
  await page.waitForTimeout(80);await expect(range).toHaveValue(paused);
  await range.fill('17');
  await figure.getByRole('button',{name:'Guitarist'}).click();
  await expect(figure.locator('.pair-reference')).toHaveAttribute('src',/clean-guitar/);
  await expect(range).toHaveValue('17');
  await figure.getByRole('button',{name:'Robot'}).click();
  await expect(range).toHaveCount(0);
  await expect(figure.locator('.comparison-methods img')).toHaveCount(4);
  await expect(figure.getByRole('link',{name:'Full figure'})).toBeVisible();
});

test('an incomplete scene preserves the displayed evidence and supports retry',async({page})=>{
  await page.route('**/images/tide-paper/robin-interior.webp',r=>r.abort());
  await page.goto('/research/tide/#image-comparison');
  const figure=page.locator('#image-comparison');
  await figure.getByRole('button',{name:'Interior',exact:true}).click();
  await expect(figure.getByRole('status')).toContainText('could not be loaded');
  await expect(figure.getByRole('button',{name:'Street',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(figure.locator('.comparison-methods img').first()).toHaveAttribute('src',/clean-street/);
  await page.unroute('**/images/tide-paper/robin-interior.webp');
  await figure.getByRole('button',{name:'Retry'}).click();
  await expect(figure.locator('.comparison-methods img').first()).toHaveAttribute('src',/clean-interior/);
});

test('reduced motion keeps manual comparison and print keeps the four published panels',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/research/tide/#image-comparison');
  const figure=page.locator('#image-comparison');
  await figure.getByRole('button',{name:'Inspect pair'}).click();
  await expect(figure.getByRole('button',{name:'Sweep across image'})).toBeHidden();
  await figure.getByRole('slider').fill('23');
  await expect(figure.getByRole('slider')).toHaveValue('23');
  await page.emulateMedia({media:'print',reducedMotion:'reduce'});
  await expect(figure.locator('.pair-inspection')).toBeHidden();
  await expect(figure.locator('.comparison-methods img').last()).toBeVisible();
});

test('an earlier slow response cannot replace the most recently selected scene',async({page})=>{
  let release!:()=>void;
  const gate = new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/images/tide-paper/tree-car.webp',async route=>{await gate;await route.continue();});
  await page.goto('/research/tide/#image-comparison');
  const figure=page.locator('#image-comparison');
  const request=page.waitForRequest('**/images/tide-paper/tree-car.webp');
  await figure.getByRole('button',{name:'Sports car'}).click();
  await request;
  await figure.getByRole('button',{name:'Interior',exact:true}).click();
  await expect(figure.locator('.comparison-methods img').first()).toHaveAttribute('src',/clean-interior/);
  const finished=page.waitForResponse('**/images/tide-paper/tree-car.webp');
  release();await finished;
  await expect(figure.getByRole('button',{name:'Interior',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(figure.locator('.comparison-methods img').last()).toHaveAttribute('src',/tide-interior/);
});

test('the expanded mobile plate fits at 320px with keyboard and readable control contrast',async({page})=>{
  await page.setViewportSize({width:320,height:812});
  await page.goto('/research/tide/#image-comparison');
  const figure=page.locator('#image-comparison');
  await figure.getByRole('button',{name:'Inspect pair'}).click();
  await expect(figure.getByRole('slider')).toHaveAccessibleDescription(/reference is on the left/);
  const dimensions=await figure.evaluate(f=>({width:window.innerWidth,scroll:document.documentElement.scrollWidth,right:f.getBoundingClientRect().right}));
  expect(dimensions.scroll).toBe(dimensions.width);
  expect(dimensions.right).toBeLessThanOrEqual(dimensions.width);
  const {default:AxeBuilder}=await import('@axe-core/playwright');
  const audit=await new AxeBuilder({page}).include('#image-comparison').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(audit.violations).toEqual([]);
});
