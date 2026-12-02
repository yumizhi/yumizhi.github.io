// Draw the interfaces at article width, with an independently composed phone edition.
import { projectPalette, drawEditions, group, paint, rect, word } from './figure-surface.mjs';

const line = (d, tone, width = 1.5, dashed = false) =>
  '<path d="'+d+'" fill="none" stroke="'+paint(tone)+'" stroke-width="'+width+'" stroke-linecap="round"'+(dashed?' stroke-dasharray="4 5"':'')+'/>';
const mark = (x,y,r,tone) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+paint(tone)+'"/>';

function signal(index) {
  if (index === 0) {
    let cells = '';
    for (let row=0; row<4; row++) for(let col=0; col<5; col++) {
      cells += rect(col*11, row*11, 10, 10, (row+col)%3===0?'ochre':'paper', 1);
    }
    return cells + line('M62 22 H77 M80 33 H97 V23 H112 V13 H128','ochre',2);
  }
  if (index === 1) {
    let bars = '';
    for (const [i,h] of [15,27,39,32,20].entries()) bars+=rect(36+i*10,22-h/2,7,h,'teal',2);
    return rect(0,9,24,24,'green',3)+line('M6 27 L12 17 L18 23','teal',2)
      +line('M24 21 H34 M84 21 H99','teal')+bars+rect(100,9,24,24,'green',3)+line('M106 27 L112 17 L118 23','teal',2);
  }
  return line('M0 30 C18 35 25 11 54 20 S93 26 129 13','muted',1.5,true)
    +line('M0 30 C18 35 25 11 54 20 C77 0 94 4 129 7','indigo',2.5)
    +line('M54 0 V17','indigo')+mark(54,20,4,'indigo');
}

function engines({w,narrow,t}) {
  const profiles=[
    [t('Classical','经典变换域'), 'Haar / DCT · QIM',t('RGB samples + token','RGB 像素与标识'), 'Rust · PyO3 · CPU','amber'],
    [t('Neural payload','神经网络载荷'), 'TrustMark / PixelSeal',t('Image tensor + bits','图像张量与比特序列'),t('CPU process / CUDA','CPU 子进程 / CUDA'),'green'],
    [t('Generative','生成式水印'), 'TIDE',t('Prompt + seed','提示词与随机种子'),t('Research runner · GPU','研究运行环境 · GPU'),'blue'],
  ];
  let art=rect(0,0,w,48,'neutral')+word(12,19,t('Application operations','应用操作'),14,'muted',600)+word(12,38,t('Generate   ·   Protect   ·   Verify   ·   Experiment','生成　·　保护　·　核验　·　实验'),15);
  art+=rect(0,54,w,55,'blue')+word(12,76,t('Engine descriptor','引擎描述'),16,'text',650)+word(12,97,t('Supported operation  /  profile  /  resource class','支持的操作　/　算法配置　/　计算资源'),14,'muted');
  const cw=narrow?w:(w-12)/3, ch=narrow?112:155;
  profiles.forEach(([heading,model,input,host,tone],i)=>{
    const x=narrow?0:i*(cw+6), y=115+(narrow?i*(ch+6):0);
    let body=rect(0,0,cw,ch,tone)+word(11,23,heading,17,'text',650)+word(11,44,model,14,'text',520);
    body+=group(narrow?182:14,narrow?30:55,signal(i));
    body+=word(11,ch-30,input,14)+word(11,ch-10,host,13,'muted');
    art+=group(x,y,body);
  });
  const bottom=115+(narrow?3*(ch+6):ch+6);
  art+=rect(0,bottom,w,50,'neutral')+word(12,bottom+21,t('Recorded at execution','执行时记录'),15,'text',650)+word(12,bottom+41,t('Runtime identity   ·   Artifacts   ·   Evidence','运行时标识　·　文件产物　·　核验证据'),14);
  return [bottom+50,art];
}

function frame({w,narrow,t}) {
  const left=10, usable=w-20, cell=usable/32;
  const fields=[
    [3,'neutral',t('Type and version','类型与版本'),'OM · 01'],
    [12,'blue',t('Release token','发布标识'),'96 bits'],
    [4,'amber','CRC-32','4 B'],
    [13,'green',t('RS parity','RS 校验符号'),'13 B'],
  ];
  let art=word(left,22,t('PixelSeal message frame','送入 PixelSeal 的消息帧'),18,'text',650);
  let offset=0;
  for(const [n,tone] of fields){
    for(let i=0;i<n;i++)art+=rect(left+(offset+i)*cell,48,cell-1,25,tone,1);
    art+=word(left+offset*cell,43,String(offset),12,'muted',480,'start',true);
    offset+=n;
  }
  art+=word(w-10,43,'32 B',12,'muted',480,'end',true);
  const stride=narrow?28:0;
  fields.forEach(([count,tone,name,detail],i)=>{
    const x=narrow?left:10+i*usable/4, y=92+i*stride;
    art+=rect(x,y-9,11,11,tone,1)+word(x+18,y+1,name,14,'text',600)
      +word(narrow?w-12:x+18,narrow?y+1:y+21,detail,13,'muted',500,narrow?'end':'start',true);
  });
  const y=narrow?217:137;
  art+=line('M10 '+(y-5)+' H'+(w-10),'muted',.8)
    +word(left,y+14,t('Readback','模型读回'),15,'text',620)
    +word(left,y+36,t('256 bits → RS decode → check header and CRC','256 个比特判决 → RS 译码 → 核对帧头和 CRC'),narrow?13:15);
  return [y+45,art];
}

function toolCall({w,narrow,t}) {
  const x=[narrow?35:68,w/2,narrow?w-47:w-73];
  let art='';
  ['Pi', t('Worker','工作进程'), t('Connector','连接器')].forEach((name,i)=>{
    art+=word(x[i],23,name,16,'text',640,'middle')+line('M'+x[i]+' 35 V309','muted',1,true);
  });
  const messages=[
    [1,0,t('Input and excerpts','输入与摘录')],
    [0,1,t('Invoke read tool','调用读取工具')],
    [1,2,t('Checked request','校验后的请求')],
    [2,1,t('Raw result','原始结果')],
    [1,0,t('Checked result','校验后的结果')],
    [0,1,t('Step output','步骤输出')],
  ];
  messages.forEach(([a,b,label],i)=>{
    const y=69+i*45, end=x[b], sign=end>x[a]?1:-1;
    art+=word((x[a]+end)/2,y-9,label,narrow?12:15,'text',540,'middle')
      +line('M'+x[a]+' '+y+' H'+end+' m'+(-5*sign)+' -3 l'+(5*sign)+' 3 l'+(-5*sign)+' 3',i===2?'ochre':'indigo',1.75);
  });
  return [313,art];
}

drawEditions(new URL('../public/images/article-plates/',import.meta.url),{
  'compute-engines':engines, 'payload-frame':frame, 'agent-read-call':toolCall,
},projectPalette);
