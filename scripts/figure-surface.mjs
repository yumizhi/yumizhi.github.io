// Text and numerical fields remain editable in the exported SVG.
import { writeFileSync } from 'node:fs';

export const ink = {
  paper:'#f6f7f9', neutral:'#e8ecf0', blue:'#e2eafa', green:'#deeee6', amber:'#f4e7d9', violet:'#eae6f5',
  teal:'#367763', indigo:'#586ea8', ochre:'#9d6a42', plum:'#796598', text:'#202a38', muted:'#536074',
};
const dark = {
  paper:'#20242d', neutral:'#303743', blue:'#303c55', green:'#273f37', amber:'#48392e', violet:'#3b344a',
  teal:'#92c3ad', indigo:'#a9bce5', ochre:'#d9b18a', plum:'#c3b0d7', text:'#eff1f5', muted:'#bdc7d6',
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
  light: {paper:'#f6f4f8', neutral:'#e6e4eb', blue:'#d6c3e9', green:'#e3c7d4', amber:'#e3e1e8', violet:'#ebe2f2',
    teal:'#855670', indigo:'#674087', ochre:'#58596b', plum:'#825167', shared:'#35685d', text:'#292332', muted:'#524a5a'},
  dark: {paper:'#201d24', neutral:'#35313b', blue:'#59416e', green:'#503440', amber:'#383843', violet:'#41334f',
    teal:'#e7b5cc', indigo:'#ddbef4', ochre:'#cbc9da', plum:'#e5b4c7', shared:'#a8d9c7', text:'#f7f2fa', muted:'#cdc4d5'},
};
export function drawEditions(dir,drawings,palette = {light: ink, dark}) {
  for (const [name,draw] of Object.entries(drawings)) {
    for (const lang of ['en','zh']) for (const narrow of [false,true]) {
      const w=narrow?320:720;
      const [h,art]=draw({w,narrow,t:(en,zh)=>lang==='zh'?zh:en});
      const style=':root{color-scheme:light dark;'+vars(palette.light)+'}@media(prefers-color-scheme:dark){:root{'+vars(palette.dark)+'}}text{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif}.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}';
      writeFileSync(new URL(name+'-'+lang+(narrow?'-narrow':'')+'.svg',dir),'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" lang="'+lang+'"><style>'+style+'</style>'+art+'</svg>\n');
    }
  }
}
