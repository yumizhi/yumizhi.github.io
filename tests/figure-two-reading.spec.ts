import {test,expect} from './fixtures';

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
