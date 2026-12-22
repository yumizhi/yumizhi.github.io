import {test, expect} from './fixtures';
import type {Page} from '@playwright/test';

type Sample = {path:string; y:number; clip:string; plate:number; sheet?:number; selected?:string|null; mark:number; mixed:boolean};
declare global { interface Window { localFrames:Sample[] } }

async function observe(page:Page) {
  await page.addInitScript(()=>{
    window.localFrames=[];
    const sample=()=>{
      const thumb=document.querySelector<HTMLElement>('.site-rail [data-slot=segmented-control-indicator]');
      const surface=document.querySelector<HTMLElement>('.reading-layout-content, .site-page-enter');
      const style=surface && getComputedStyle(surface);
      window.localFrames.push({
        path:location.pathname, y:thumb?.getBoundingClientRect().y ?? 0,
        clip:thumb ? getComputedStyle(thumb).clipPath : 'none',
        plate:document.querySelector('[data-shared-plate]')?.getBoundingClientRect().width ?? 0,
        selected:document.querySelector('.work-sheet [aria-current=page]')?.getAttribute('href'),
        sheet:document.querySelector('.work-sheet[data-state=closed]')?.getBoundingClientRect().top,
        mark:document.querySelector('[data-work-locator]')?.getBoundingClientRect().height ?? 0,
        mixed:!!document.querySelector('[data-route-history-layer]') ||
          document.getAnimations().some(a=>!!(a.effect as KeyframeEffect)?.pseudoElement?.startsWith('::view-transition')) ||
          !!style && (style.transform!=='none'||style.clipPath!=='none'||Number(style.opacity)!==1),
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

const rail = (page:Page,path:string)=>page.locator('.site-rail a[href="'+path+'"]');
const indicator = '.site-rail [data-slot=segmented-control-indicator]';

test('adjacent selection travels, distant selection changes at its endpoints and pages stay still',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await observe(page);
  await page.goto('/');
  const thumb=page.locator(indicator);
  await expect(thumb).toBeVisible();
  const home=(await thumb.boundingBox())!.y;
  await rail(page,'/research/').click();
  await expect(rail(page,'/research/')).toHaveAttribute('aria-current','page');
  await page.waitForTimeout(300);
  const research=(await thumb.boundingBox())!.y;
  expect(await page.evaluate(([a,b])=>window.localFrames.some(f=>f.y>a+1 && f.y<b-1),[home,research])).toBe(true);
  await page.evaluate(()=>{window.localFrames=[];});
  await rail(page,'/cv/').click();
  await expect(rail(page,'/cv/')).toHaveAttribute('aria-current','page');
  await page.waitForTimeout(250);
  const cv=(await thumb.boundingBox())!.y;
  const frames=await page.evaluate(()=>window.localFrames);
  expect(new Set(frames.filter(f=>f.clip!=='none').map(f=>f.clip)).size).toBeGreaterThan(1);
  expect(frames.some(f=>f.y>research+2 && f.y<cv-2)).toBe(false);
  await rail(page,'/').click();
  await expect(page.locator('.ph-intro')).toBeVisible();
  expect(await page.evaluate(()=>window.localFrames.some(f=>f.mixed))).toBe(false);
});

for (const slug of ['sasbo','sparse-meta-learning','tide']) {
  test('only matching artwork travels in both directions: '+slug,async({page})=>{
    await page.setViewportSize({width:1440,height:900});
    await observe(page);
    await page.goto('/research/');
    const link=page.locator('[data-paper="'+slug+'"] h2 a');
    await link.hover();
    const proof=page.locator('.publication-row[data-paper="'+slug+'"] .publication-row-media img[data-slug="'+slug+'"][data-shown=true]');
    await expect(proof).toBeVisible();
    await page.waitForTimeout(320);
    await link.click();
    await expect(page.locator('#paper-feature img')).toBeVisible();
    await page.waitForTimeout(270);
    await page.locator('.work-back').click();
    await expect(link).toBeFocused();
    await page.waitForTimeout(260);
    const frames=await page.evaluate(()=>window.localFrames);
    expect(frames.some(f=>f.mixed)).toBe(false);
    if(slug==='tide'){
      expect(frames.some(f=>f.plate)).toBe(false);
      expect(new Set(frames.filter(f=>f.path.includes('/tide/') && f.mark).map(f=>f.mark)).size).toBeGreaterThan(1);
    }else{
      for(const entering of [true,false]){
        const widths=frames.filter(f=>f.path.includes('/'+slug+'/')===entering && f.plate).map(f=>f.plate);
        expect(new Set(widths).size).toBeGreaterThan(1);
        expect(widths.at(-1)!>widths[0]).toBe(entering);
      }
    }
    await expect(page.locator('[data-work-locator],[data-shared-plate]')).toHaveCount(0);
  });
}

test('mobile picker and native history exchange a complete article and restore focus',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await observe(page);
  await page.goto('/research/tide/');
  const picker=page.getByRole('button',{name:'Switch paper'});
  await picker.click();
  await page.getByRole('dialog',{name:'Papers'}).getByRole('link',{name:/SASBO/}).click();
  await expect(page.locator('#paper-feature img')).toHaveAttribute('src',/sasbo/);
  await expect(page.locator('.work-sheet')).toHaveCount(0);
  expect(await page.evaluate(()=>new Set(window.localFrames.filter(f=>f.path.includes('/sasbo/') && f.sheet!==undefined).map(f=>f.sheet)).size)).toBeGreaterThan(1);
  expect(await page.evaluate(()=>window.localFrames.filter(f=>f.path.includes('/sasbo/') && f.sheet!==undefined).every(f=>f.selected==='/research/sasbo/'))).toBe(true);
  await page.goBack();
  await expect(picker).toBeFocused();
  await page.goForward();
  await expect(page.locator('main h1')).toContainText('SASBO');
  expect(await page.evaluate(()=>window.localFrames.some(f=>f.mixed||f.plate))).toBe(false);
});

test('reduced motion and missing snapshot API keep native navigation available',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>Object.defineProperty(document,'startViewTransition',{value:undefined}));
  await observe(page);
  await page.goto('/research/');
  const link=page.locator('[data-paper=sasbo] h2 a');
  await link.click();
  await page.locator('.work-back').click();
  await expect(link).toBeFocused();
  expect(await page.evaluate(()=>window.localFrames.some(f=>f.mixed||f.mark||f.plate||f.clip!=='none'))).toBe(false);
});

test('Back interrupts a moving preview and leaves the original entry usable',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await observe(page);
  await page.goto('/research/');
  const link=page.locator('[data-paper=sasbo] h2 a');
  await link.hover();
  await expect(page.locator('.publication-row[data-paper=sasbo] .publication-row-media img[data-slug=sasbo][data-shown=true]')).toBeVisible();
  await page.waitForTimeout(320);
  await page.evaluate(()=>{
    const reverse=()=>{
      const flight=document.getAnimations().find(a=>a.id==='shared-plate');
      if(!flight || Number(flight.currentTime)<45){ requestAnimationFrame(reverse); return; }
      document.querySelector<HTMLAnchorElement>('.work-back')?.click();
    };
    requestAnimationFrame(reverse);
  });
  await link.click();
  await expect.poll(()=>page.evaluate(()=>window.localFrames.some(f=>f.path.includes('/sasbo/')&&f.plate>0))).toBe(true);
  await expect(link).toBeFocused();
  await expect(page.locator('[data-shared-plate],[data-work-locator]')).toHaveCount(0);
  await expect(page.locator('.publication-row[data-paper=sasbo] .publication-row-media img[data-slug=sasbo][data-shown=true]')).toHaveCSS('opacity','1');
});

test('without view transitions the original poster stays available immediately',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.addInitScript(()=>Object.defineProperty(document,'startViewTransition',{value:undefined}));
  await observe(page);
  await page.goto('/research/');
  const link=page.locator('[data-paper=sasbo] h2 a');
  await link.hover();
  await page.waitForTimeout(400);
  await link.click();
  await expect(page.locator('#paper-feature img')).toBeVisible();
  await page.locator('.work-back').click();
  await expect(link).toBeFocused();
  expect(await page.evaluate(()=>window.localFrames.some(f=>f.plate||f.mixed))).toBe(false);
});
