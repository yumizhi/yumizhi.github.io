// Cold local navigations in fresh desktop contexts, followed by a figure open/close endurance check.
const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
  const result={browser:browser.version(),navigation:[],figureCycles:[]};
  for(const url of process.argv.slice(3)){
    for(let run=0;run<3;run++){
      const context=await browser.newContext({viewport:{width:1440,height:900}});
      const page=await context.newPage();
      await page.addInitScript(()=>{
        window.measure={lcp:0,cls:0};
        new PerformanceObserver(l=>{for(const e of l.getEntries())window.measure.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
        new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.measure.cls+=e.value}).observe({type:'layout-shift',buffered:true});
      });
      await page.goto(url);
      await page.waitForTimeout(1100);
      result.navigation.push({url,run,...await page.evaluate(()=>({...window.measure,js:performance.getEntriesByType('resource').filter(e=>e.name.includes('/chunks/')&&e.name.split('?')[0].endsWith('.js')).length,retiredAssets:performance.getEntriesByType('resource').filter(e=>/robot\.webp|\/sampling\/|\/images\/diffusion\//.test(e.name)).map(e=>e.name)}))});
      await context.close();
    }
  }
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  await page.goto(process.argv.at(-1)+'/research/tide/');
  const cdp=await page.context().newCDPSession(page);
  const trigger=page.locator('#paper-feature .paper-feature-image');
  await trigger.scrollIntoViewIfNeeded();
  await page.evaluate(()=>{window.samples=[];window.sampling=true;let last;function tick(t){if(last)window.samples.push(t-last);last=t;if(window.sampling)requestAnimationFrame(tick)}requestAnimationFrame(tick)});
  for(let i=0;i<=20;i++){
    if(i%5===0){await cdp.send('HeapProfiler.collectGarbage');result.figureCycles.push({cycles:i,heap:(await cdp.send('Runtime.getHeapUsage')).usedSize,...await cdp.send('Memory.getDOMCounters')})}
    if(i===20)break;
    await trigger.click(); await page.waitForTimeout(i%2?370:75); await page.keyboard.press('Escape'); await page.waitForTimeout(280);
  }
  result.frames=await page.evaluate(()=>{window.sampling=false;const v=window.samples.sort((a,b)=>a-b);return{n:v.length,p95:v[Math.floor(.95*v.length)],over18ms:v.filter(x=>x>18).length,ghosts:document.querySelectorAll('.paper-image-flight').length}});
  await browser.close();fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
