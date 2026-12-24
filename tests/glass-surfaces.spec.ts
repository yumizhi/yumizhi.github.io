import { test, expect } from './fixtures';

test('without WebGL, dragging across unequal filter labels selects the label under the pointer', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(original, {
      apply(target, self, args) {
        return args[0] === 'webgl2' ? null : Reflect.apply(target, self, args);
      },
    });
  });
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
  test('reading navigation stays centred and leaves the chapter menu usable at '+width, async ({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto('/research/sasbo/');
    const bar=page.locator('.work-reader-rail');
    await page.evaluate(()=>scrollTo(0,400));
    const box=(await bar.boundingBox())!;
    const viewport=await page.evaluate(()=>document.documentElement.clientWidth);
    expect(Math.abs(box.x+box.width/2-viewport/2)).toBeLessThan(1);
    expect(box.x).toBeGreaterThanOrEqual(7);
    for (const action of await bar.locator('.work-back,.work-picker-sheet,.toc-toggle,.reader-more').all()) {
      await expect(action).toBeInViewport();
      const bounds=(await action.boundingBox())!;
      expect(Math.min(bounds.width,bounds.height)).toBeGreaterThanOrEqual(44);
    }
    await bar.locator('.work-picker-sheet').click();
    await expect(page.locator('.work-sheet')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.work-sheet')).toBeHidden();
    await expect(bar.locator('.work-picker-sheet')).toBeFocused();
    await bar.locator('.toc-toggle').click();
    await expect(bar.locator('.toc-panel')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(bar.locator('.toc-panel')).toBeHidden();
  });
}

test('live search resizes through intermediate heights and restores the trigger', async ({page})=>{
  await page.goto('/');
  const trigger=page.locator('#site-search-trigger');
  await expect(trigger).toBeVisible();
  await trigger.click();
  const input=page.getByRole('combobox').first();
  await expect(input).toBeFocused();
  await page.waitForTimeout(300);
  const heights=page.evaluate(()=>new Promise<number[]>(resolve=>{
    const values:number[]=[];
    const start=performance.now();
    function sample(){
      values.push(Math.round(document.querySelector('.site-search-field [data-glass-host]')!.getBoundingClientRect().height));
      if(performance.now()-start<650) requestAnimationFrame(sample);
      else resolve(values);
    }
    sample();
  }));
  await input.fill('EPUB Toolkit');
  const frames=await heights;
  expect(new Set(frames).size).toBeGreaterThan(3);
  expect(frames.at(-1)!).toBeGreaterThan(frames[0]);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test.use({ launchOptions: {
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  args: ['--enable-unsafe-swiftshader'],
} });

test('the moving lens paints, commits the filter and hands focus back after a menu closes', async ({page}) => {
  await page.goto('/research/');
  const group = page.getByRole('group', {name:'Filter research'});
  const host = group.locator('[data-glass-host]');
  await expect(host).toHaveCount(1);
  const buttons = group.getByRole('button');
  const a = (await buttons.first().boundingBox())!;
  const b = (await buttons.last().boundingBox())!;
  await page.mouse.move(a.x+16,a.y+16);
  await page.mouse.down();
  await page.mouse.move(b.x+14,b.y+16,{steps:12});
  await expect(host).toHaveAttribute('data-glass-moving','');
  await expect.poll(() => host.locator('canvas').first().evaluate((canvas:HTMLCanvasElement) => {
    const ctx=canvas.getContext('2d');
    return ctx?.getImageData(0,0,canvas.width,canvas.height).data.some((v,i)=>i%4===3 && v>0);
  })).toBe(true);
  await page.mouse.up();
  await expect(buttons.last()).toHaveAttribute('aria-pressed','true');
  const trigger=page.locator('.appearance-trigger');
  await trigger.click();
  await expect(page.locator('[data-glass-popup] canvas').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-glass-popup]')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(host).toHaveCount(0);
  await expect(group.locator('[data-slot=segmented-control-indicator]')).toBeVisible();
});

test('Escape returns the visible menu to its trigger over multiple frames', async ({page})=>{
  await page.goto('/');
  const trigger=page.locator('.appearance-trigger');
  await expect(trigger).toBeVisible();
  await trigger.click();
  const popup=page.locator('.appearance-menu');
  await expect.poll(()=>popup.evaluate(el=>Number(el.style.getPropertyValue('--glass-out')))).toBeGreaterThan(.95);
  const returnFrames=popup.evaluate(el=>new Promise<number[]>(resolve=>{
    const values:number[]=[];
    const start=performance.now();
    function sample(){
      if (!el.isConnected || performance.now()-start>2500) return resolve(values);
      if(el.hasAttribute('data-ending-style')) values.push(Number(el.style.getPropertyValue('--glass-out')));
      requestAnimationFrame(sample);
    }
    sample();
  }));
  await page.keyboard.press('Escape');
  expect((await returnFrames).some(v=>v>0 && v<1)).toBe(true);
  await expect(popup).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('the detached clear button restores directory results and input focus',async({page})=>{
  await page.goto('/research/');
  const field=page.getByRole('textbox',{name:'Search research'});
  await expect(page.locator('.directory-search [data-glass-ready]')).toBeVisible();
  const count=await page.locator('.publication-row').count();
  await field.fill('TIDE');
  await expect(page.locator('.publication-row')).toHaveCount(1);
  await page.getByRole('button',{name:'Clear search'}).click();
  await expect(field).toHaveValue('');
  await expect(field).toBeFocused();
  await expect(page.locator('.publication-row')).toHaveCount(count);
});

test('search grows from its invoking control and reverses without a stranded dialog',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/research/');
  const trigger=page.locator('#site-search-trigger');
  await expect(trigger).toBeVisible();
  const start=(await trigger.boundingBox())!;
  const frames=page.evaluate(()=>new Promise<number[][]>(resolve=>{
    const samples:number[][]=[];
    const begin=performance.now();
    function sample(){
      const field=document.querySelector('.site-search-field');
      if(field){
        const r=field.getBoundingClientRect();
        samples.push([r.x,r.width]);
      }
      if(performance.now()-begin<1100) requestAnimationFrame(sample);
      else resolve(samples);
    }
    sample();
  }));
  await trigger.click();
  const path=await frames;
  expect(path.length).toBeGreaterThan(4);
  expect(path[0][0]).toBeLessThan(start.x+100);
  expect(path.at(-1)![1]-path[0][1]).toBeGreaterThan(200);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('download and copy are separate keyboard actions',async({page})=>{
  await page.goto('/research/');
  await page.getByRole('button',{name:'Cite TIDE',exact:true}).click();
  const card=page.locator('.citation-card');
  await expect(card).toHaveAttribute('data-glass-ready','');
  await card.getByRole('button',{name:'Download .bib for TIDE',exact:true}).focus();
  await page.keyboard.press('Tab');
  await expect(card.getByRole('button',{name:'Copy',exact:true})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
});

test('reduced motion keeps the mobile preference buttons usable without a lens',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/research/');
  await page.getByRole('button',{name:'More navigation options',exact:true}).click();
  const themes=page.getByRole('group',{name:'Appearance'});
  await themes.getByRole('button',{name:'Dark'}).click();
  await expect(themes.getByRole('button',{name:'Dark'})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('integrated list plates stay clipped inside their frames and cover labels use the image as their backdrop',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto('/research/');
  const plates=page.locator('.publication-row-media');
  await expect(plates).toHaveCount(3);
  await expect(plates.locator('img[data-shown=true]')).toHaveCount(3);
  await expect.poll(()=>plates.evaluateAll(frames=>frames.every(el=>{
    const box=el.getBoundingClientRect();
    const img=el.querySelector('img')!.getBoundingClientRect();
    return img.left>=box.left-1 && img.right<=box.right+1 && img.top>=box.top-1 && img.bottom<=box.bottom+1;
  }))).toBe(true);
  await page.getByRole('button',{name:'Grid',exact:true}).click();
  const cover=page.getByTestId('research-card-tide').locator('.comparison-cover');
  await expect(cover.locator('.cover-legend[data-glass-ready]')).toHaveCount(3);
  await expect(cover.locator('img')).toHaveCount(3);
});

for (const width of [320, 1440]) {
  test('switching citation format keeps the reading position at '+width, async ({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto('/research/tide/');
    const block=page.locator('.citation-block');
    await block.scrollIntoViewIfNeeded();
    await page.evaluate(()=>document.fonts.ready);
    const bounds=()=>block.evaluate(el=>[el.getBoundingClientRect().height,window.scrollY]);
    const initial=await bounds();
    for(const name of ['APA','GB/T 7714','BibTeX']){
      await block.getByRole('tab',{name}).click();
      await expect(block.getByRole('tabpanel')).toBeVisible();
      expect(await bounds()).toEqual(initial);
    }
  });
}

test('the horizontal navigation paints a travelling lens and settles on the destination', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  const nav=page.getByRole('navigation',{name:'Main navigation'});
  await expect(nav.locator('canvas[data-tab-lens]')).toBeAttached();
  // Sample the visible ink, since the canvas itself spans the entire track.
  const travel=page.evaluate(()=>new Promise<number[]>(resolve=>{
    const positions:number[]=[];
    const start=performance.now();
    function sample(){
      const canvas=document.querySelector<HTMLCanvasElement>('.site-rail [data-glass-moving] canvas[data-tab-lens]');
      if(canvas?.width && canvas.height){
        const pixels=canvas.getContext('2d')!.getImageData(0,0,canvas.width,canvas.height).data;
        let left=canvas.width,right=-1;
        for(let i=3;i<pixels.length;i+=4){
          if(pixels[i]<32)continue;
          const x=(i>>2)%canvas.width;
          left=Math.min(left,x);
          right=Math.max(right,x);
        }
        if(right>=left)positions.push((left+right)/2);
      }
      if(performance.now()-start>3500 || (positions.length && !canvas))resolve(positions);
      else requestAnimationFrame(sample);
    }
    sample();
  }));
  const research=nav.getByRole('link',{name:'Research',exact:true});
  await research.click();
  const positions=await travel;
  expect(new Set(positions).size).toBeGreaterThan(2);
  expect(Math.max(...positions)-Math.min(...positions)).toBeGreaterThan(20);
  await expect(research).toHaveAttribute('aria-current','page');
  await expect(research.locator('[data-glass-highlight]')).toHaveCSS('opacity','1');
});

test('reader toolbar liquid glass never traps dark lightbox scrim after closing a zoomed poster', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/research/tide/');
  await page.evaluate(()=>scrollTo({top:180,behavior:'instant'}));
  const railHost=page.locator('.work-reader-sticky .rail-glass');
  await expect(railHost).toHaveAttribute('data-glass-ready','');

  const meanLuma=()=>railHost.locator('canvas').evaluate((canvas:HTMLCanvasElement)=>{
    const ctx=canvas.getContext('2d');
    if(!ctx||!canvas.width||!canvas.height)return 0;
    const {data}=ctx.getImageData(0,0,canvas.width,canvas.height);
    let sum=0,count=0;
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<180)continue;
      sum+=0.2126*data[i]+0.7152*data[i+1]+0.0722*data[i+2];
      count++;
    }
    return count?sum/count:0;
  });

  const before=await meanLuma();
  expect(before).toBeGreaterThan(215);

  const opener=page.locator('#paper-feature .paper-feature-image');
  await opener.click();
  const dialog=page.getByRole('dialog',{name:'Conference Poster · NeurIPS 2026'});
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button',{name:'Close full-size figure'}).click();
  await expect(page.locator('.paper-image-flight')).toHaveCount(0);
  await page.waitForTimeout(80);

  const after=await meanLuma();
  expect(Math.abs(after-before)).toBeLessThan(6);
  await expect(railHost).toHaveAttribute('data-glass-tone','light');
});
