// Controlled illustrations for the system and subsystem views. Vertical spacing
// describes containment; intervals in the runtime view share an event axis.
import {projectPalette,drawEditions,group,rect,word} from './figure-surface.mjs';
const dir=new URL('../public/images/architecture/',import.meta.url);

function invocation({w,narrow,t}) {
  const half=(w-10)/2, width=narrow?w:half;
  function envelope(x,y,title,tone,rows) {
    return group(x,y,rect(0,0,width,122,tone,9)+word(13,27,title,17,'text',625)+
      rows.map(([a,b],i)=>word(13,57+i*40,a,14,'muted')+word(narrow?141:155,57+i*40,b,15,'text',570,'start',true)).join(''));
  }
  const y=narrow?132:0;
  let art=envelope(0,0,t('Worker request','工作进程请求'),'blue',[[t('Invocation ID','调用标识'),'i₁'],[t('Selected engine','选定引擎'),t('profile + build','配置 + 构建')]])+
    envelope(narrow?0:half+10,y,t('Model reply','模型进程回复'),'green',[[t('Invocation ID','调用标识'),'i₁'],[t('Payload','回复内容'),t('result','计算结果')]]);
  const b=y+135;
  art+=rect(0,b,w,82,'paper',8)+word(13,b+26,t('Admission to the job ledger','提交至任务账本的条件'),17,'text',620)
    +word(13,b+51,t('Matching reply ID · current attempt and lease','返回标识相符 · 尝试版本与租约仍有效'),narrow?13:16,'muted')
    +word(13,b+70,t('The broker carries the job ID.','消息队列传递任务编号。'),13,'muted');
  return [b+83,art];
}
function ownership({w,narrow,t}) {
  const edge=(d,color)=>'<path d="'+d+'" fill="none" stroke="var(--'+color+')" stroke-width="1.6"/>';
  const file=(x,y,name,color)=>rect(x,y-12,4,15,color,1)+word(x+10,y,name,14,'text',520,'start',true);
  const chapters=['v1/01.xhtml','v2/01.xhtml'];
  const fonts=['font.woff','type.woff'];
  if(narrow){
    let art=word(8,22,t('Two source archives','两份来源归档'),18,'text',630);
    for(let i=0;i<2;i++) {
      const x=i*160;
      art+=rect(x,32,155,92,i?'violet':'blue')+word(x+10,53,i?'B.epub':'A.epub',15,'text',610)
        +file(x+10,81,'01.xhtml',i?'plum':'indigo')+file(x+10,108,fonts[i],'shared');
    }
    art+=rect(0,139,w,143,'paper')+word(10,162,t('Collection · resource paths','合集中的资源路径'),16,'text',630)
      +file(12,190,chapters[0],'indigo')+file(12,216,chapters[1],'plum')+file(12,242,'v1/font.woff','shared')
      +word(12,268,t('A and B both reference this font.','两卷的字体记录指向同一份数据。'),14,'muted');
    art+=word(8,307,t('Restore by source record','按来源记录恢复'),16,'text',630);
    for(let i=0;i<2;i++)art+=word(10,334+i*28,i?'B':'A',15,i?'plum':'indigo',650)
      +word(42,334+i*28,'01.xhtml   +   '+fonts[i],15,'text',500,'start',true);
    return [374,art];
  }
  const column=(x,title)=>word(x+10,22,title,17,'text',650);
  let art=column(0,t('Source volumes','来源分卷'))+column(252,t('Merged EPUB','合订文件'))+column(548,t('Restored volumes','恢复出的分卷'));
  for(let i=0;i<2;i++)for(const x of [0,548]){
    const y=40+i*112;
    art+=rect(x,y,172,97,i?'violet':'blue')+word(x+12,y+23,i?'B.epub':'A.epub',16,'text',640)
      +file(x+12,y+53,'01.xhtml',i?'plum':'indigo')+file(x+12,y+80,fonts[i],'shared');
  }
  art+=rect(252,40,216,209,'paper')+file(265,93,chapters[0],'indigo')+file(265,146,'v1/font.woff','shared')
    +word(275,167,t('One stored payload','一份字体字节'),13,'muted')+file(265,205,chapters[1],'plum');
  for(const [x,side] of [[172,1],[548,-1]]){
    const end=x+side*80, bend=x+side*39;
    art+=edge('M'+x+' 89 H'+end,'indigo')+edge('M'+x+' 201 H'+end,'plum')
      +edge('M'+x+' 116 H'+bend+' V142 H'+end+' M'+x+' 228 H'+bend+' V142','shared');
  }
  art+=rect(0,263,w,40,'neutral')+word(12,288,'MergeRecord',16,'text',650)
    +word(145,288,t('Source archive  ·  original href  ·  merged href  ·  reference edits','来源卷　·　原文件路径　·　合订路径　·　逐处引用改写'),15);
  return [305,art];
}
function recovery({w,narrow,t}) {
  const rows=[
    ['blue',t('Approval pending','待审批'),t('Approval gate reached','到达审批节点'),t('Wait for the owner’s decision.','等待所有者作出决定。')],
    ['amber',t('Outcome uncertain','结果待核对'),t('Dispatch recorded, receipt missing','已登记派发，缺少回执'),t('Reconcile the external effect before replay.','先核对外部动作是否生效，再决定是否重试。')],
    ['green',t('Run succeeded','运行已完成'),t('Final checkpoint committed','末步检查点已提交'),t('Read the stored result for delivery.','读取已存结果，继续投递。')],
  ];
  let art=word(12,24,t('Durable record at recovery','恢复时可读取的持久化记录'),18,'text',625);
  const step=narrow?98:77;
  rows.forEach(([tone,state,event,action],i)=>{
    const y=42+i*step;
    art+=rect(0,y,w,step-7,tone,8)+word(13,y+24,state,17,'text',630)+word(narrow?13:223,y+(narrow?49:26),event,narrow?14:16,'text',540)+word(narrow?13:223,y+(narrow?74:51),action,narrow?13:15,'muted');
  });
  return [42+3*step,art];
}
function request({w,narrow,t}) {
  const offset=narrow?82:135, cw=(w-offset-6)/4;
  const times=[t('Request','请求'),t('Admit','登记'),t('Execute','执行'),t('Deliver','投递')];
  let art=word(8,24,t('One member request','一次成员请求'),19,'text',630);
  times.forEach((s,i)=>{art+=word(offset+(i+.5)*cw,54,s,narrow?12:15,'muted',530,'middle');});
  const lanes=[
    [t('Member','成员'),'neutral',[[0,1,t('Send','发起')],[3,1,t('Inbox','收件箱')]]],
    [t('Application','应用'),'blue',[[.85,1.25,t('Pin release','固定版本')]]],
    [t('Worker','工作进程'),'green',[[2,1,t('Execute','运行')]]],
    [t('SQLite','SQLite'),'violet',[[1,.95,t('Run','运行记录')],[2.2,1.6,t('Checkpoint','检查点')]]],
  ];
  lanes.forEach(([name,tone,spans],i)=>{
    const y=65+i*42;art+=rect(0,y,w,37,'paper',5)+word(7,y+23,name,narrow?12:16,'text',550);
    for(const [begin,len,txt] of spans)art+=rect(offset+begin*cw,y+4,cw*len-3,29,tone,4)+word(offset+(begin+len/2)*cw-1,y+23,txt,narrow?11:14,'text',570,'middle');
  });
  art+=rect(0,244,w,65,'green',7)+word(12,267,t('Model / tool call','模型或工具调用'),16,'text',600)+word(12,291,t('Step output is saved under the originating run.','步骤输出随检查点关联到发起它的运行。'),narrow?13:15,'muted');
  return [311,art];
}
function stack({w,narrow,t},kind) {
  const half=(w-10)/2;
  const data={
    originmark:[t('Image workspace','图像工作台'),t('Generate · Protect · Verify · Experiment','生成 · 保护 · 核验 · 变换实验'),t('Control plane','控制平面'),t('Task specification · job ledger · dispatch','任务配置 · 任务账本 · 可靠派发'),[t('Native compute','原生计算'),'Pillow · Rust'],[t('Model inference','模型推理'),'PyTorch · TIDE'],['PostgreSQL','RabbitMQ',t('Object store','对象存储')]],
    'epub-toolkit':[t('EPUB collection','EPUB 合订本'),t('Browser · Node CLI · Python CLI','浏览器 · Node CLI · Python CLI'),t('Publication model','逻辑出版物'),t('Package · manifest · spine · navigation','包文档 · 清单 · 书脊 · 目录'),['TypeScript','Web Worker'],['Python','ZIP I/O'],['content.opf','nav.xhtml','MergeRecord']],
    native:[t('Python media adapter','Python 媒体适配器'),'Pillow · EXIF · RGB8',t('Native interface','原生接口'),'PyO3 · width × height × 3',[t('Watermark','水印算子'),'embed / decode'],[t('Metrics','度量算子'),'compare / difference'],['RGB8',t('Frame','帧字节'),t('Pixel errors','像素误差')]],
  }[kind];
  let art=rect(0,0,w,70,'neutral',8)+word(13,29,data[0],19,'text',630)+word(13,55,data[1],narrow?13:15,'muted')
    +rect(0,80,w,67,'blue',8)+word(13,107,data[2],17,'text',630)+word(13,132,data[3],narrow?13:15,'muted');
  for(const i of [0,1]){const x=i*(half+10);art+=rect(x,157,half,81,i?'green':'amber',8)+word(x+10,185,data[4+i][0],narrow?15:18,'text',630)+word(x+10,213,data[4+i][1],narrow?13:16,'muted');}
  data[6].forEach((v,i)=>{const width=(w-10)/3;art+=rect(i*(width+5),248,width,40,'neutral',5)+word(i*(width+5)+width/2,274,v,narrow?13:15,'text',580,'middle');});
  return [290,art];
}
drawEditions(dir,{invocation,ownership,recovery,'personal-agent':request,originmark:c=>stack(c,'originmark'),'epub-toolkit':c=>stack(c,'epub-toolkit'),native:c=>stack(c,'native')},projectPalette);
