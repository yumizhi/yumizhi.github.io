import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';

const [base,output]=process.argv.slice(2);
if(!base||!output) throw Error('Pass a local production origin and a JSON output path.');
const browser=await chromium.launch({channel:'chrome'});
const results={environment:{viewport:'390x844',touch:true,cpuSlowdown:4,latencyMs:100,downloadMbps:3},budgets:{lcpMs:2500,searchFocusMs:200,p95FrameMs:34},cold:[],motion:[]};
const options={viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2};
async function pageFor(language,throttleNetwork=true){
  const ctx=await browser.newContext(options);
  const page=await ctx.newPage();
  const client=await ctx.newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate',{rate:4});
  if(throttleNetwork) await client.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:375000,uploadThroughput:500000});
  await page.addInitScript(language=>{
    localStorage.setItem('homepage-language',language);
    window.metrics={cls:0,lcp:null};
    window.inputDurations={};
    new PerformanceObserver(list=>{
      for(const e of list.getEntries()) if(e.interactionId)
        window.inputDurations[e.interactionId]=Math.max(window.inputDurations[e.interactionId]||0,e.duration);
    }).observe({type:'event',buffered:true,durationThreshold:16});
    new PerformanceObserver(list=>{for(const e of list.getEntries()) window.metrics.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list=>{for(const e of list.getEntries()) if(!e.hadRecentInput) window.metrics.cls+=e.value;}).observe({type:'layout-shift',buffered:true});
    document.addEventListener('pointerdown',e=>{if(e.target.closest('#site-search-trigger')) window.searchStart=performance.now();},true);
    document.addEventListener('focusin',e=>{if(e.target instanceof HTMLInputElement && window.searchStart) window.metrics.searchFocusMs=performance.now()-window.searchStart;},true);
  },language);
  return {page,ctx};
}
async function during(page,action) {
  await page.evaluate(()=>{window.intervals=[];let prev;function tick(t){if(prev)window.intervals.push(t-prev);prev=t;window.probeRAF=requestAnimationFrame(tick);}window.probeRAF=requestAnimationFrame(tick);});
  await action();await page.waitForTimeout(400);
  return page.evaluate(()=>{cancelAnimationFrame(window.probeRAF);let a=window.intervals.sort((a,b)=>a-b);return {samples:a.length,medianMs:+a[Math.floor(.5*a.length)].toFixed(1),p95Ms:+a[Math.floor(.95*a.length)].toFixed(1),over50ms:a.filter(n=>n>50).length};});
}
try{
 for(const lang of ['en','zh']){
   const {page,ctx}=await pageFor(lang);
   await page.goto(base,{waitUntil:'load'});
   await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(600);
   await page.locator('#site-search-trigger').tap();
   await page.waitForFunction(()=>window.metrics.searchFocusMs != null);
   const m=await page.evaluate(()=>{const fonts=performance.getEntriesByType('resource').filter(r=>/\.woff2(?:$|\?)/.test(r.name));return {...window.metrics,htmlLang:document.documentElement.lang,fontRequests:fonts.length,fontBytes:fonts.reduce((n,r)=>n+r.encodedBodySize,0)};});
   results.cold.push({lang,...m});
   await page.keyboard.press('Escape');
   await page.locator('.mobile-menu').tap();
   const drawer=page.locator('.site-drawer');
   const languageFrames=await during(page,async()=>{
     await drawer.locator('.drawer-setting').first().getByRole('button',{name:lang==='en'?'中文':'English',exact:true}).tap();
     await page.evaluate(()=>document.fonts.ready);
   });
   const themeFrames=await during(page,async()=>{
     await drawer.locator('.drawer-setting').last().getByRole('button').last().tap();
   });
   results.motion.push({surface:'Language switch',from:lang,...languageFrames},{surface:'Theme switch',from:lang,...themeFrames});
   const interactions=await page.evaluate(()=>Object.values(window.inputDurations));
   results.cold.at(-1).interactionSampleCount=interactions.length;
   results.cold.at(-1).slowestRecordedInteractionMs=interactions.length?Math.max(...interactions):null;
   await ctx.close();
 }
 for(const optics of [true,false]){
   const {page,ctx}=await pageFor('en',false);
   if(!optics) await page.emulateMedia({contrast:'more'});
   await page.goto(base);const plate=page.locator('.project-card-cover--epub');
   await plate.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
   const filterCount=await plate.locator('filter').count();
   const frame=await during(page,async()=>{for(const i of [1,0,1,0]){await plate.getByRole('button').nth(i).tap();await page.waitForTimeout(160);}});
   results.motion.push({surface:'EPUB preview',optics,filterCount,...frame});await ctx.close();
 }
 const {page,ctx}=await pageFor('en',false);
 await page.goto(new URL('/research/tide/',base).href);
 const fig=page.locator('#image-comparison');await fig.scrollIntoViewIfNeeded();
 const frame=await during(page,async()=>{for(const i of [1,2,0,1]){await fig.getByRole('button').nth(i).tap();await fig.locator('[aria-busy=false]').waitFor();}});
 results.motion.push({surface:'TIDE figure scene selection',...frame});await ctx.close();
 results.withinBudget=results.cold.every(m=>m.lcp>0 && m.lcp<=results.budgets.lcpMs && m.searchFocusMs<=results.budgets.searchFocusMs) && results.motion.every(m=>m.p95Ms<=results.budgets.p95FrameMs);
 await writeFile(output,JSON.stringify(results,null,2)+'\n');console.log(results);
} finally {await browser.close();}
