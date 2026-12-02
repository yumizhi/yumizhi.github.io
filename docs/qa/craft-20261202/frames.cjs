// Freeze the live Web Animation at known times for composition review.
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path');
const dir=process.argv[2];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const p=await b.newPage({viewport:{width:1280,height:800}});fs.mkdirSync(dir,{recursive:true});
 await p.goto(process.env.BASE_URL+'/research/tide/');
 const opener=p.locator('#paper-feature .paper-feature-image');
 await opener.scrollIntoViewIfNeeded();
 await opener.focus();
 await p.screenshot({path:path.join(dir,'poster-start.png')});
 await p.evaluate(()=>{
   const original=Element.prototype.animate;
   Element.prototype.animate=function(...args){
     const animation=original.apply(this,args);
     if(this.classList.contains('paper-image-flight')){animation.pause();window.paperReview=animation;}
     return animation;
   };
 });
 await opener.click();await p.waitForFunction(()=>window.paperReview);
 for(const percent of [25,50,75]){
   await p.evaluate(n=>{window.paperReview.currentTime=window.paperReview.effect.getTiming().duration*n/100},percent);
   await p.screenshot({path:path.join(dir,'poster-'+percent+'.png')});
 }
 await p.keyboard.press('Escape');
 await p.evaluate(()=>{window.paperReview.currentTime=window.paperReview.effect.getTiming().duration/2});
 await p.screenshot({path:path.join(dir,'poster-reverse.png')});
 await p.evaluate(()=>window.paperReview.finish());
 await p.waitForFunction(()=>!document.querySelector('.paper-image-flight'));
 await p.screenshot({path:path.join(dir,'poster-return.png')});
 await b.close();
})().catch(e=>{console.error(e);process.exitCode=1});
