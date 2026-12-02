import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { projectPalette, drawEditions, group, rect, word } from './figure-surface.mjs';

const dir=new URL('../public/images/article-plates/',import.meta.url);
const street=readFileSync(new URL('../public/images/tide-paper/tide-street.webp',import.meta.url)).toString('base64');

// Store the deterministic coefficient fields as small embedded PNGs. Opposite
// frequencies share a magnitude. Only the selected annulus is highlighted.
function pngChunk(tag, bytes) {
  const type=Buffer.from(tag), data=Buffer.concat([type,bytes]);
  let crc=0xffffffff;
  for (const byte of data) {
    crc^=byte;
    for (let bit=0;bit<8;bit++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  const result=Buffer.alloc(bytes.length+12);
  result.writeUInt32BE(bytes.length); data.copy(result,4); result.writeUInt32BE((crc^0xffffffff)>>>0,result.length-4);
  return result;
}
function spectrum(recovered) {
  const n=89, pixels=Buffer.alloc(n*(1+3*n));
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const u=x-44,v=y-44,r=Math.hypot(u,v),i=v<0||(v===0&&u<0)?-1:1;
    const random=seed=>{const z=Math.sin(i*u*43.21+i*v*57.34+seed)*47829;return z-Math.floor(z);};
    const selected=r>=22&&r<=29;
    const strength=selected ? .18+.82*(recovered?.76*random(1)+.24*random(7):random(1)) : 0;
    const base=recovered ? 15+37*random(3)+55*Math.exp(-r/9) : 15+9*random(1);
    const color=[base+strength*102,base+7+strength*159,base+15+strength*155];
    const offset=y*(1+3*n)+1+x*3;
    color.forEach((value,k)=>pixels[offset+k]=Math.min(255,Math.round(value)));
  }
  const info=Buffer.alloc(13);info.writeUInt32BE(n);info.writeUInt32BE(n,4);info[8]=8;info[9]=2;
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),pngChunk('IHDR',info),pngChunk('IDAT',deflateSync(pixels)),pngChunk('IEND',Buffer.alloc(0))]).toString('base64');
}
const fields=[spectrum(false),spectrum(true)];
const photo=(x,y,size,uri,type,clip)=>'<clipPath id="'+clip+'"><rect x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" rx="8"/></clipPath><image clip-path="url(#'+clip+')" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" preserveAspectRatio="xMidYMid slice" href="data:image/'+type+';base64,'+uri+'"/>';
function readback({w,narrow,t}) {
  let art='';
  const h=narrow?400:317;
  // On a phone the photograph precedes the pair. The two spectra stay together.
  const size=narrow?137:168, side=narrow?12:24, top=narrow?155:52;
  art+=rect(0,0,w,h,'paper',12);
  if(narrow) {
    art+=photo(12,12,85,street,'webp','received')+word(111,40,t('Received image','收到的图像'),17,'text',620)
      +word(111,66,t('Encode and invert','编码并部分反演'),14,'muted')+word(111,86,t('to the write step τ','回到写入时刻 τ'),14,'muted');
  } else {
    art+=word(side,32,t('Received image','收到的图像'),17,'text',630)+photo(side,top,size,street,'webp','received')
      +word(side,248,t('Encode and partially invert','编码并部分反演'),14,'muted');
  }
  const x1=narrow?12:261,x2=narrow?171:480;
  art+=word(x1,narrow?128:30,t('Frequency domain at the write step τ','写入时刻 τ 的频域'),narrow?15:18,'text',630);
  [x1,x2].forEach((x,k)=>{
    art+=photo(x,top,size,fields[k],'png','field'+k)
      +word(x,top+size+24,k?t('Recovered latent','反演潜变量'):t('Registered template','登记模板'),narrow?14:16,'text',620);
  });
  const by=narrow?342:270;
  art+=rect(12,by,w-24,43,'green',7)+rect(22,by+15,12,12,'teal',3)
    +word(44,by+26,t('Compare coefficients inside the same mask','只比较同一掩码内的复系数'),narrow?13:16,'text',550);
  return [h,art];
}
function projection({w,narrow,t}) {
  const left=narrow?116:205, unit=narrow?19:40;
  let art=rect(0,0,w,205,'paper',10)+word(13,26,t('One residual in an orthonormal basis','正交基下的一个残差示例'),narrow?16:19,'text',620);
  const headings=[t('Text span','文本子空间'),t('Orthogonal','正交方向')];
  const offset=k=>left+k*(w-left)/2;
  headings.forEach((s,k)=>{art+=word(offset(k),58,s,narrow?13:16,'muted',580);});
  [t('Watermark','水印残差'),t('Projection','投影分量'),t('Remainder','保留分量')].forEach((s,row)=>{
    const y=75+row*41;
    art+=word(13,y+21,s,narrow?14:16,'text',540);
    [row===2?0:3,row===1?0:2].forEach((count,k)=>{
      if(!count) art+=word(offset(k),y+20,'0',16,'muted',500);
      for(let i=0;i<count;i++) art+=rect(offset(k)+i*(unit+3),y,unit,27,k?'teal':'indigo',4);
    });
  });
  return [205,art];
}
function coefficient({w,narrow,t}) {
  const half=(w-12)/2;
  let art=rect(0,0,w,68,'paper',8)+word(14,26,t('Input coefficient / quantization step','输入系数 / 量化步长'),15,'muted')+word(14,53,'2.35',25,'text',630);
  for (const [bit,level] of [[0,2],[1,3]]) {
    const x=bit*(half+12);
    art+=group(x,78,rect(0,0,half,125,bit?'green':'blue',9)+word(14,27,t('Write bit ','写入比特 ')+bit,15,'text',580)+word(14,74,String(level),44,bit?'teal':'indigo',600)+word(14,104,bit?t('Nearest odd level','最近奇数量化级'):t('Nearest even level','最近偶数量化级'),narrow?13:16,'muted'));
  }
  return [205,art];
}
function gates({w,narrow,t}) {
  const rows=[['0.15','1','0'],['0.50','0','0'],['0.85','0','1']];
  const col=[14,w*.47,w*.72]; let art=rect(0,0,w,200,'paper',9);
  [t('Shared draw u','共享抽样 u'),'M⁻','M⁺'].forEach((s,i)=>{art+=word(col[i],27,s,16,'text',600);});
  rows.forEach(([u,...states],i)=>{
    const y=48+i*49;art+=word(col[0],y+21,u,17,'text',500,'start',true);
    states.forEach((state,k)=>{art+=rect(col[k+1],y,47,29,state==='1'?'teal':'neutral',6)+word(col[k+1]+23.5,y+20,state,16,state==='1'?'paper':'text',620,'middle');});
  });
  return [200,art];
}
function roles({w,narrow,t}) {
  const left=narrow?66:142,cw=(w-left-8)/4;
  let art=word(6,24,t('Model roles across two example tasks','两次示例任务中的模型分工'),narrow?15:19,'text',630);
  art+=rect(left,39,cw*3-3,31,'blue',5)+word(left+1.5*cw,60,t('Training pool','训练模型池'),15,'text',600,'middle')
    +rect(left+3*cw,39,cw-3,31,'green',5)+word(left+3.5*cw,60,t('Test','评估'),15,'text',600,'middle');
  ['A','B','C','D'].forEach((id,i)=>{art+=word(left+(i+.5)*cw,96,id,18,'text',610,'middle',true);});
  const rows=[
    [t('Task 1','任务 1'),['support','query','idle','idle']],
    [t('Task 2','任务 2'),['idle','support','query','idle']],
    [t('Transfer','迁移评估'),['idle','idle','idle','test']],
  ];
  const role={support:[t('Support','支持'),'blue'],query:[t('Query','查询'),'violet'],test:[t('Evaluate','评估'),'green'],idle:['—','paper']};
  rows.forEach(([label,entries],row)=>{
    const y=109+42*row;art+=word(6,y+22,label,narrow?13:16,'text',560);
    entries.forEach((r,k)=>{const [name,tone]=role[r];art+=rect(left+k*cw,y,cw-3,34,tone,4)+word(left+(k+.5)*cw-1,y+22,name,narrow?12:15,r==='idle'?'muted':'text',530,'middle');});
  });
  return [232,art];
}
function watch({w,narrow,t}) {
  const headers=[t('Source record','来源记录'),t('In storage','库内状态'),t('Delivery','投递处理')];
  const rows=[
    [t('First poll','首次轮询'),'URL · A',t('Pending','待投递'),t('Quiet hours','免打扰时段')],
    [t('Same content','同一内容'),'URL · A',t('Still pending','继续待投递'),t('Defer','暂缓')],
    [t('Digest due','摘要到期'),'URL · A',t('Eligible','可入选'),t('Select item','选入摘要')],
    [t('After delivery','投递后更新'),'URL · B',t('Pending again','重新待投递'),t('New revision','内容有更新')],
  ];
  const cols=[12,w*.43,w*.72];let art=rect(0,0,w,268,'paper',9);
  headers.forEach((name,i)=>{art+=word(cols[i],25,name,narrow?13:17,'text',620);});
  rows.forEach(([a,key,state,action],i)=>{
    const y=37+i*54;art+=rect(6,y,w-12,48,i===2?'green':i===3?'blue':'neutral',4)
      +word(cols[0],y+18,a,narrow?13:15,'text',570)+word(cols[0],y+37,key,12,'muted',500,'start',true)
      +word(cols[1],y+29,state,narrow?12:16,'text',540)+word(cols[2],y+29,action,narrow?12:15,'muted');
  });
  return [268,art];
}
drawEditions(dir,{readback,projection,gates,roles});
drawEditions(dir,{coefficient,watch},projectPalette);
