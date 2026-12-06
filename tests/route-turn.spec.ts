import {test,expect} from './fixtures';
import type {Page} from '@playwright/test';

type Sample={path:string;side:string;name:string;alpha:number;clip:string;hit:boolean};
declare global {interface Window { routeSamples:Sample[]; routeHistoryEffects:{id:string;keys:boolean}[] }}

async function observe(page:Page) {
  await page.addInitScript(()=>{
    window.routeSamples=[]; window.routeHistoryEffects=[];
    const animate=Element.prototype.animate;
    Element.prototype.animate=function(keys,options) {
      if (typeof options==='object' && options?.id?.startsWith('route-history'))
        window.routeHistoryEffects.push({id:options.id,keys:Array.isArray(keys)&&keys.every(k=>!!k.clipPath && k.opacity===undefined)});
      return animate.call(this,keys,options);
    };
    const inspect=()=>{
      for (const anim of document.getAnimations()) {
        if (!(anim instanceof CSSAnimation) || !/^paper-(open|close|under)$/.test(anim.animationName)) continue;
        const incoming=(anim.effect as KeyframeEffect).pseudoElement?.includes('::view-transition-new');
        const side=incoming?'new':'old';
        const name=(anim.effect as KeyframeEffect).pseudoElement;
        const style=getComputedStyle(document.documentElement,name || ('::view-transition-'+side+'(route-reading)'));
        const button=document.querySelector('#work-picker-menu'),r=button?.getBoundingClientRect();
        const hit=r?document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===button:false;
        window.routeSamples.push({path:location.pathname,side,name:anim.animationName,alpha:+style.opacity,clip:style.clipPath,hit});
      }
      requestAnimationFrame(inspect);
    }; requestAnimationFrame(inspect);
  });
}

test('ordinary pages, papers, and Home exchange opaque surfaces; the work picker remains live',async({page},info)=>{
  await page.setViewportSize({width:1440,height:900});
  await observe(page);await page.goto('/');
  try {
    for(const [selector,path,dir] of [
      ['.site-rail a[href="/research/"]','/research/','forward'],
      ['[data-paper=tide] h2 a','/research/tide/','forward'],
      ['[data-work-picker][href="/research/sasbo/"]','/research/sasbo/','forward'],
      ['.site-rail a[href="/"]','/','forward']
    ]) {
      if (path === '/research/sasbo/') await page.locator('#work-picker-menu').click();
      await page.locator(selector).first().click();
      await expect.poll(()=>page.evaluate(([path,dir])=>{
        const s=window.routeSamples.filter(x=>x.path===path && x.clip!=='none');
        return ['old','new'].every(side=>s.some(x=>x.side===side&&x.alpha===1)) && new Set(s.filter(x=>x.name===(dir==='back'?'paper-close':'paper-open')).map(x=>x.clip)).size>=2;
      },[path,dir]),{message:'Opaque clipped surfaces for ' + path,intervals:[35]}).toBe(true);
      await page.evaluate(()=>(document as Document & {activeViewTransition?:ViewTransition}).activeViewTransition?.finished);
    }
    expect(await page.evaluate(()=>window.routeSamples.some(s=>s.path==='/research/sasbo/'&&s.hit))).toBe(true);
  } catch (error) {
    const samples = await page.evaluate(() => ({ samples: window.routeSamples, data: { ...document.documentElement.dataset }, url: location.href, origin: history.state?.publicationOrigin }));
    await info.attach('route surface samples', {body: JSON.stringify(samples,null,2),contentType:'application/json'});
    throw error;
  }
});

test('a browser history traversal preserves two clipped surfaces and releases the snapshot',async({page})=>{
  await observe(page);await page.goto('/research/tide/');await page.locator('#work-picker-menu').click();await page.locator('[data-work-picker][href="/research/sasbo/"]').click();
  await expect(page).toHaveURL(/sasbo\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/tide\/$/);
  await expect.poll(()=>page.evaluate(()=>window.routeHistoryEffects.filter(s=>s.keys).map(s=>s.id))).toEqual(expect.arrayContaining(['route-history-in','route-history-out']));
  await expect(page.locator('[data-route-history-layer]')).toHaveCount(0);
});

test('the mobile picker retains the clipped article transition and returns to its trigger', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await observe(page);
  await page.goto('/research/tide/');
  const picker = page.getByRole('button', { name:'Switch paper' });
  await picker.click();
  await page.getByRole('dialog', { name: 'Papers' }).getByRole('link', { name: /SASBO/ }).click();
  await expect.poll(() => page.evaluate(() => {
    const frames = window.routeSamples.filter(frame => frame.path === '/research/sasbo/' && frame.alpha === 1 && frame.clip !== 'none');
    return frames.some(frame => frame.side === 'old') && new Set(frames.filter(frame => frame.side === 'new').map(frame => frame.clip)).size > 1;
  })).toBe(true);
  await page.goBack();
  await expect(page).toHaveURL(/\/research\/tide\/$/);
  await expect(picker).toBeFocused();
});
