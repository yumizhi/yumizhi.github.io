// Controlled illustrations for the system and subsystem views. Vertical spacing
// describes containment; intervals in the runtime view share an event axis.
import {drawEditions,group,rect,word} from './figure-surface.mjs';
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
  const half=(w-10)/2;
  let art='';
  for(const [i,font] of ['font.woff','type.woff'].entries()){
    const x=i*(half+10);
    art+=rect(x,0,half,92,i?'violet':'blue',7)+word(x+12,24,t('Volume ','来源卷 ')+(i?'B':'A'),16,'text',620)
      +word(x+12,51,font,16,'text',480,'start',true)+word(x+12,75,t('Original href','原卷资源路径'),13,'muted');
  }
  art+=rect(0,102,w,118,'green',8)+word(13,129,t('One binary in the collection','合订包中的一份字体'),19,'text',630)
    +word(13,152,t('Same media type and SHA-256 digest','媒体类型一致，SHA-256 摘要相同'),14,'muted');
  // Repeated typographic specimen represents one stored font, not a second copy.
  art+=word(14,202,'Aa',42,'teal',560)+word(84,185,t('Shared font bytes','共享字体字节'),16,'text',580)+word(84,206,t('Two ownership records','两份来源卷归属记录'),14,'muted');
  art+=word(12,252,t('Restored paths','按卷恢复原路径'),16,'text',630);
  for(const [i,font] of ['font.woff','type.woff'].entries()){
    const x=i*(half+10);art+=rect(x,265,half,43,'paper',5)+word(x+12,292,(i?'B / ':'A / ')+font,narrow?13:16,'text',540,'start',true);
  }
  return [310,art];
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
drawEditions(dir,{invocation,ownership,recovery,'personal-agent':request,originmark:c=>stack(c,'originmark'),'epub-toolkit':c=>stack(c,'epub-toolkit'),native:c=>stack(c,'native')});
