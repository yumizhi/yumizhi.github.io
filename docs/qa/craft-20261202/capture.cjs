// Run from the repository root. BASE_URL must serve a production static export.
const { chromium, webkit } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');
const base = process.env.BASE_URL;
const root = process.env.EXPORT_DIR || 'out';
const destination = process.argv[2];
if (!base || !destination) throw Error('BASE_URL and evidence directory are required');
fs.mkdirSync(destination, { recursive: true });
const views = [[1440,900],[1280,800],[768,1024],[390,844],[375,812]];
const pages = ['/', '/research/', '/research/tide/', '/research/sasbo/', '/research/sparse-meta-learning/', '/projects/', '/projects/originmark/', '/projects/personal-agent/', '/projects/epub-toolkit/', '/resources/', '/cv/'];
const records = [];
async function run(engine, name) {
  const options = name === 'chromium' ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' } : {};
  const browser = await engine.launch(options);
  try {
    for (const [i,[width,height]] of views.entries()) {
      if (name === 'webkit' && i !== 3) continue;
      const dark = i === 1 || i === 3, zh = i === 2 || i === 3;
      const context = await browser.newContext({ viewport:{width,height}, colorScheme:dark?'dark':'light', hasTouch:width<800, deviceScaleFactor:1 });
      await context.addInitScript(({zh})=>{
        localStorage.setItem('homepage-language', zh?'zh':'en');
        window.lab={cls:0,lcp:0};
        for (const type of ['layout-shift','largest-contentful-paint']) {
          if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
          new PerformanceObserver(list=>{for(const e of list.getEntries()){
            if(type==='layout-shift' && !e.hadRecentInput) window.lab.cls+=e.value;
            if(type==='largest-contentful-paint') window.lab.lcp=e.startTime;
          }}).observe({type,buffered:true});
        }
      },{zh});
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      for(const route of pages){
        errors.length=0;
        const slug=route.replaceAll('/','-').replace(/^-|-$/g,'')||'home';
        const res = await page.goto(base+route,{waitUntil:'load'});
        await page.evaluate(()=>document.fonts.ready);
        await page.waitForTimeout(400);
        const result=await page.evaluate(()=>({...window.lab,lang:document.documentElement.lang,dark:document.documentElement.classList.contains('dark'),overflow:document.documentElement.scrollWidth-innerWidth,scripts:[...document.scripts].map(s=>s.src).filter(Boolean).map(s=>new URL(s).pathname),heading:document.querySelector('h1')?.textContent}));
        const jsGzip=result.scripts.reduce((sum,s)=>sum+(fs.existsSync(path.join(root,s))?gzipSync(fs.readFileSync(path.join(root,s))).length:0),0);
        delete result.scripts;
        const file=name+'-'+width+'-'+(zh?'zh':'en')+'-'+(dark?'dark':'light')+'-'+slug+'.png';
        await page.screenshot({path:path.join(destination,file),timeout:12000});
        records.push({name,width,height,route,status:res.status(),errors:[...errors],jsGzip,...result,file});
      }
      await context.close();
      fs.writeFileSync(path.join(destination,'matrix.json'),JSON.stringify(records,null,2));
    }
    if(name==='chromium'){
      const ctx=await browser.newContext({viewport:{width:1280,height:800},recordVideo:{dir:destination,size:{width:1280,height:800}}});
      const p=await ctx.newPage();
      await p.goto(base+'/research/');
      const link=p.locator('main a[href$="/research/tide/"]:visible').first();
      await link.hover(); await p.waitForTimeout(400); await link.click(); await p.waitForTimeout(500);
      const figure=p.locator('.paper-feature-image').first(); await figure.scrollIntoViewIfNeeded(); await figure.click(); await p.waitForTimeout(420); await p.keyboard.press('Escape'); await p.waitForTimeout(420); await p.goBack(); await p.waitForTimeout(400);
      const video=p.video(); await ctx.close();
      const recorded=await video.path(); fs.renameSync(recorded,path.join(destination,'research-navigation.webm'));
    }
  } finally {await browser.close();}
}
(async()=>{await run(chromium,'chromium'); await run(webkit,'webkit');})().catch(e=>{console.error(e);process.exitCode=1});
