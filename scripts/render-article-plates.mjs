// Editable layouts for the figures embedded in the technical articles.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const out = resolve('public/images/article-plates');
mkdirSync(out, { recursive: true });
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const text = (x, y, s, cls = '', anchor = 'start') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${esc(s)}</text>`;
const line = (x1, y1, x2, y2, cls = 'wire') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
const box = (x, y, w, h, cls) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="${cls}"/>`;
const style = `
:root{color-scheme:light dark;--ink:#263343;--muted:#47576a;--line:#8999aa;--soft:#edf1f5;--blue:#dce8f6;--green:#dceee5;--amber:#f4e6d7;--purple:#7b588f;--teal:#286d57}
@media(prefers-color-scheme:dark){:root{--ink:#eeeef4;--muted:#bdc6d3;--line:#8192a4;--soft:#242932;--blue:#29394e;--green:#233d34;--amber:#44382e;--purple:#d1a8e6;--teal:#96d4b4}}
text{fill:var(--ink);font:15px -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif}.head{font-size:17px;font-weight:630}.small{font-size:13px;fill:var(--muted)}.mono{font:13px ui-monospace,Menlo,monospace}.wire,.tick,.guide,.vector,.residual{fill:none;stroke:var(--line);stroke-width:1.4}.guide{stroke-dasharray:4 4}.tick{stroke:var(--ink)}.vector,.residual{stroke:var(--purple);stroke-width:2.6}.residual{stroke:var(--teal)}.soft{fill:var(--soft)}.blue{fill:var(--blue)}.green{fill:var(--green)}.amber{fill:var(--amber)}
`;
function lease(narrow, tr) {
  const w = narrow ? 316 : 680, start = narrow ? 11 : 112, end = w-14;
  const x = t => start + (end-start)*t;
  const rows = narrow ? [72,143,214] : [66,120,174];
  const labels = [tr('Worker A','进程 A'),tr('Worker B','进程 B'),tr('Job ledger','任务账本')];
  const bar = (a,b,y,label,tone) => box(x(a),y,x(b)-x(a),28,tone)+text((x(a)+x(b))/2,y+19,label,'','middle');
  let art = text(start,19,tr('One job · elapsed time','同一项任务 · 时间'),'small')+line(start,32,end,32)+line(end-6,28,end,32)+line(end-6,36,end,32);
  rows.forEach((y,i)=>{art+=text(narrow?start:3,narrow?y-8:y+19,labels[i], 'head')+line(start,y+14,end,y+14);});
  art+=bar(0,.79,rows[0],tr('Compute · claim 4','计算 · 认领版本 4'),'amber')+bar(.47,1,rows[1],tr('Compute · claim 5','计算 · 认领版本 5'),'green');
  art+=bar(0,.43,rows[2],tr('Owner A · 4','A 持有 · 4'),'blue')+bar(.47,1,rows[2],tr('Owner B · 5','B 持有 · 5'),'blue');
  art+=line(x(.79),rows[0]+28,x(.79),rows[1]-4,'guide')+text(x(.79)-3,rows[0]+44,tr('Late result','旧结果返回'),'small','end');
  return [w,rows[2]+39,art];
}
function book(narrow,tr) {
  const w=narrow?316:680, col=narrow?304:324;
  const x1=5,x2=narrow?5:351,y1=8,y2=narrow?161:8;
  const panel=(x,y,name,tone)=>box(x,y,col,137,tone)+text(x+13,y+25,name,'head');
  let art=panel(x1,y1,tr('Package · content.opf','包文档 · content.opf'),'blue');
  art+=text(x1+13,y1+53,'manifest','small')+text(x1+13,y1+76,'s0_text   v1/chapters/01.xhtml','mono')+text(x1+13,y1+99,'s1_text   v2/chapters/01.xhtml','mono')+text(x1+13,y1+124,'spine    [s0_text, s1_text]','mono');
  art+=panel(x2,y2,tr('Reader · page turns','阅读器 · 翻页顺序'),'green');
  for (const [i,name] of [tr('At a window','窗边'),tr('At the edge','边缘')].entries()){
    const x=x2+14+i*(col-26)/2;
    art+=box(x,y2+43,(col-34)/2,79,'soft')+text(x+9,y2+64,'0'+(i+1),'small')+text(x+9,y2+92,name)+text(x+9,y2+112,'s'+i+'_text','mono');
  }
  const y3=y2+158;
  art+=text(7,y3+13,tr('Navigation · nav-merged.xhtml','目录 · nav-merged.xhtml'),'head');
  for(const [i,volume,chapter] of [[0,tr('Light','光'),tr('At a window','窗边')],[1,tr('Shade','影'),tr('At the edge','边缘')]]){
    const x=9+i*(w/2), y=y3+40;
    art+=text(x,y,volume)+line(x+4,y+5,x+4,y+22)+line(x+4,y+22,x+16,y+22)+text(x+22,y+27,chapter);
  }
  return [w,y3+77,art];
}
function projection(narrow,tr) {
  const w=narrow?316:640, ox=narrow?33:75, base=163, dx=narrow?153:280, dy=104;
  const tip=ox+dx, top=base-dy;
  let art=box(9,base-8,w-18,16,'blue')+line(12,base,w-10,base);
  art+=line(ox,base,tip,top,'vector')+line(tip-10,top+1,tip,top,'vector')+line(tip-4,top+9,tip,top,'vector');
  art+=line(tip,base,tip,top,'residual')+line(tip-4,top+8,tip,top,'residual')+line(tip+4,top+8,tip,top,'residual');
  art+=line(tip-10,base,tip-10,base-10)+line(tip-10,base-10,tip,base-10);
  art+=text(ox+4,top-18,tr('Watermark residual','水印残差'),'head')+text(tip+9,top+40,tr('Retained','保留的'),'small')+text(tip+9,top+58,tr('component','正交分量'),'small');
  art+=text((ox+tip)/2,base+27,tr('Projection onto Bₜ','在 Bₜ 上的投影'),'small','middle')+text(w-10,base+53,tr('Bₜ · recent text directions','Bₜ · 近期文本方向'),'','end');
  return [w,base+66,art];
}
for(const [name,draw] of Object.entries({lease,book,projection})){
  for(const lang of ['en','zh'])for(const narrow of [false,true]){
    const tr=(en,zh)=>lang==='zh'?zh:en;
    const [w,h,art]=draw(narrow,tr);
    writeFileSync(resolve(out,name+'-'+lang+(narrow?'-narrow':'')+'.svg'),
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" lang="${lang}"><style>${style}</style>${art}</svg>\n`);
  }
}
