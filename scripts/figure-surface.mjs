// Text and numerical fields remain editable in the exported SVG.
import { writeFileSync } from 'node:fs';

export const ink = {
  paper:'#f6f7f9', neutral:'#e8ecf0', blue:'#e2eafa', green:'#deeee6', amber:'#f4e7d9', violet:'#eae6f5',
  teal:'#275e4d', indigo:'#425893', ochre:'#8a5934', plum:'#6a528c', text:'#1a2230', muted:'#49566a',
};
const dark = {
  paper:'#1a1d24', neutral:'#2b313d', blue:'#2b364e', green:'#233a32', amber:'#43352a', violet:'#362f45',
  teal:'#98ccb6', indigo:'#b3c5ec', ochre:'#dfb892', plum:'#cbb8df', text:'#f3f5f8', muted:'#c3ccd9',
};
const vars = colors => Object.entries(colors).map(([key,val]) => '--'+key+':'+val).join(';');
export const paint = tone => tone.startsWith('#') ? tone : 'var(--'+tone+')';
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
export function rect(x,y,w,h,tone='neutral',radius=6) {
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+radius+'" fill="'+paint(tone)+'"/>';
}
export function word(x,y,value,size=16,tone='text',weight=480,align='start',mono=false) {
  return '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+paint(tone)+'"'+(mono?' class="mono"':'')+'>'+escape(value)+'</text>';
}
export function group(x,y,content) { return '<g transform="translate('+x+' '+y+')">'+content+'</g>'; }
// Neutral structure, amethyst processing, and a warmer plum for a parallel path.
export const projectPalette = {
  light: {paper:'#f7f5f9', neutral:'#ebe8f0', blue:'#dfd1ee', green:'#eedce5', amber:'#e4e2eb', violet:'#f0e7f7',
    teal:'#662b4d', indigo:'#4e2372', ochre:'#444656', plum:'#6a2f51', shared:'#1f4e45', text:'#1d1824', muted:'#4a4254'},
  dark: {paper:'#1b1920', neutral:'#2b2832', blue:'#433057', green:'#482d3b', amber:'#31303c', violet:'#332642',
    teal:'#efb9d4', indigo:'#e3c5fa', ochre:'#d4d2e2', plum:'#eeb7ce', shared:'#a8dcc9', text:'#f7f2fa', muted:'#cfc7d8'},
};
export function drawEditions(dir,drawings,palette = {light: ink, dark}) {
  for (const [name,draw] of Object.entries(drawings)) {
    for (const lang of ['en','zh']) for (const narrow of [false,true]) {
      const w=narrow?320:720;
      const [h,rawArt]=draw({w,narrow,t:(en,zh)=>lang==='zh'?zh:en});
      const art=rawArt.replace(/var\(--([a-z-]+)\)/g,(m,k)=>palette.light[k]?'var(--'+k+','+palette.light[k]+')':m);
      const style=':root{color-scheme:light dark;'+vars(palette.light)+'}@media(prefers-color-scheme:dark){:root{'+vars(palette.dark)+'}}text{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}';
      writeFileSync(new URL(name+'-'+lang+(narrow?'-narrow':'')+'.svg',dir),'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" lang="'+lang+'"><style>'+style+'</style>'+art+'</svg>\n');
    }
  }
}
