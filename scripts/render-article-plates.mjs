// Regenerate the publication illustrations, including the direct SVG asset URLs.
import './render-architecture.mjs';
import './render-publication-model.mjs';
import './render-research-figures.mjs';
import './render-project-mechanisms.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import {projectPalette,drawEditions,rect,word} from './figure-surface.mjs';

function lease({w,narrow,t}) {
  const left=narrow?8:118, range=w-left-8;
  const pos=fraction=>left+range*fraction;
  const y1=narrow?70:57, y2=narrow?135:104, y3=narrow?199:151;
  let art=word(8,23,t('One job across two claims','两次认领，同一项任务'),18,'text',630);
  function lane(y,label,tone,begin,end,value) {
    const x=pos(begin),width=pos(end)-x;
    return word(narrow?left:8,narrow?y-7:y+22,label,14,'muted',560)
      +rect(left,y,range,32,'paper',5)+rect(x,y,width,32,tone,5)+word(x+width/2,y+21,value,14,'text',570,'middle');
  }
  art+=lane(y1,t('Worker A','工作进程 A'),'amber',0,.75,t('Compute · claim 4','计算 · 认领版本 4'));
  art+=lane(y2,t('Worker B','工作进程 B'),'green',.46,1,t('Compute · claim 5','计算 · 认领版本 5'));
  art+=lane(y3,t('Ledger owner','账本所有者'),'blue',0,.46,'A · 4');
  art+=rect(pos(.46)+2,y3,range*.54-2,32,'violet',5)+word(pos(.73),y3+21,'B · 5',14,'text',600,'middle');
  art+=word(8,y3+60,t('A returns after the takeover.','A 在接管之后才交回计算结果。'),15,'text',600)+word(8,y3+84,t('Result fence: 4     Current fence: 5','结果所带版本：4     当前账本版本：5'),14,'muted');
  return [y3+94,art];
}
drawEditions(new URL('../public/images/article-plates/',import.meta.url),{lease},projectPalette);

// Preserve the previously shared poster URL with the new composition.
await sharp(new URL('../public/images/sam-method-overview.svg',import.meta.url).pathname)
  .webp({quality:94}).toFile(new URL('../public/images/sam-method-poster.webp',import.meta.url).pathname);

// Intrinsic sizes reserve space before a lazy figure loads in either layout.
const dimensions = {};
for (const [folder, names] of Object.entries({
  'article-plates':['lease','book','readback','projection','coefficient','roles','gates','watch','compute-engines','payload-frame','agent-read-call'],
  architecture:['invocation','ownership','recovery','personal-agent','originmark','epub-toolkit','native'],
})) {
  for (const name of names) {
    dimensions[name] = {};
    for (const [layout,suffix] of [['wide',''],['narrow','-narrow']]) {
      const path = new URL('../public/images/'+folder+'/'+name+'-en'+suffix+'.svg',import.meta.url);
      const match = readFileSync(path,'utf8').match(/<svg[^>]* width="(\d+)" height="(\d+)"/);
      dimensions[name][layout] = {width:Number(match[1]),height:Number(match[2])};
    }
  }
}
writeFileSync(new URL('../src/lib/figure-dimensions.json',import.meta.url),JSON.stringify(dimensions,null,2)+'\n');
