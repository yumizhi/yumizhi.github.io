import {projectPalette,drawEditions,group,rect,word} from './figure-surface.mjs';
const dir=new URL('../public/images/article-plates/',import.meta.url);

function book({w,narrow,t}) {
  const gutter=10,cw=narrow?w:(w-2*gutter)/3,height=427;
  const at=i=>[i*(cw+gutter),0];
  function panel(i,tone,title,detail,content) {
    const [x,y]=at(i);
    return group(x,y,rect(0,0,cw,height,tone,9)+word(12,28,title,18,'text',635)+word(12,49,detail,13,'muted')+content);
  }
  function module(y,heading,field,meaning) {
    return rect(10,y,cw-20,74,'paper',5)+word(18,y+21,heading,15,'text',610)+word(18,y+42,field,13,'text',480,'start',true)+word(18,y+62,meaning,13,'muted');
  }
  function folder(x,y,title) {
    return group(x,y,'<path d="M0 0h7l3 3h10v12H0z" fill="var(--indigo)" opacity=".65"/>'+word(26,13,title,14,'text',570,'start',true));
  }
  function file(x,y,name,note) {
    return group(x,y,'<path d="M0 0h8l4 4v12H0z" fill="var(--paper)" stroke="var(--muted)" stroke-width=".9"/>'+word(18,12,name,13,'text',500,'start',true)+word(18,32,note,13,'muted'));
  }
  if (narrow) {
    // Keep each representation readable in a single phone column. The two
    // source paths stay beside their IDs so the mapping survives reflow.
    let art=rect(0,0,w,196,'neutral',8)+word(12,24,t('EPUB archive','EPUB 归档'),17,'text',630)
      +folder(12,39,'META-INF/')+word(40,76,'container.xml',13,'text',500,'start',true)
      +folder(12,88,'OEBPS/')+word(40,125,'content.opf  ·  nav-merged.xhtml',13,'text',500,'start',true);
    ['v1','v2'].forEach((v,i)=>{
      const y=135+i*28;art+=rect(12,y,w-24,25,i?'violet':'blue',4)+word(20,y+17,v+'/chapters/01.xhtml',13,'text',500,'start',true)+word(w-19,y+17,i?'s1_text':'s0_text',13,'text',550,'end',true);
    });
    art+=rect(0,205,w,158,'blue',8)+word(12,232,t('Parsing and resolution','包文档与引用解析'),17,'text',630);
    for (const [i,[name,field]] of [[t('Package locator','包文档定位'),'rootfile.full-path'],[t('Manifest index','清单索引'),'id · href · media-type'],[t('Spine resolver','书脊解析'),'itemref.idref'],[t('Navigation parser','目录解析'),'nav[epub:type=toc]']].entries()){
      const y=243+i*28;art+=rect(9,y,w-18,25,'paper',3)+word(15,y+17,name,13,'text',560)+word(142,y+17,field,12,'muted',480,'start',true);
    }
    art+=rect(0,372,w,182,'green',8)+word(12,398,t('Publication model','逻辑出版物'),17,'text',630)
      +word(12,423,t('Contents labels','目录标题'),13,'muted',560)+word(209,423,t('Spine ID','书脊标识'),13,'muted',560);
    [[t('Light','光'),t('At a window','窗边'),'s0_text'],[t('Shade','影'),t('At the edge','边缘'),'s1_text']].forEach(([parent,child,id],i)=>{
      const y=432+i*43;art+=rect(10,y,w-20,39,i?'violet':'blue',4)+word(16,y+16,parent,14,'text',600)+word(32,y+32,child,13,'muted')+word(209,y+25,id,14,'text',500,'start',true);
    });
    art+=word(12,539,t('Manifest: 2 chapters and 3 navigation files','资源清单：2 份章节、3 份目录文件'),13,'muted');
    return [555,art];
  }
  let archive=folder(12,71,'META-INF/')+file(24,101,'container.xml',t('Package location','声明包文档位置'))
    +folder(12,158,'OEBPS/')+file(24,187,'content.opf',t('Manifest and spine','清单与书脊'))
    +file(24,235,'nav-merged.xhtml',t('Collection navigation','合订本目录'));
  ['v1','v2'].forEach((v,i)=>{
    const y=291+i*60;archive+=rect(12,y,cw-24,52,i?'violet':'blue',4)+file(20,y+7,v+'/chapters/01.xhtml',i?'s1_text':'s0_text');
  });
  let art=panel(0,'neutral',t('EPUB archive','EPUB 归档'),t('Light and Shade · selected files','《光与影》· 相关文件'),archive);
  art+=panel(1,'blue',t('Parsing and resolution','包文档与引用解析'),t('Package base: OEBPS/','包文档基目录：OEBPS/'),
    module(69,t('Package locator','包文档定位'),'rootfile.full-path','OEBPS/content.opf')+
    module(154,t('Manifest index','资源清单索引'),'id · href · media-type',t('Resolve each relative path','将相对路径还原到包内文件'))+
    module(239,t('Spine resolver','书脊解析'),'itemref.idref',t('Look up the ordered IDs','按书脊顺序查找清单标识'))+
    module(324,t('Navigation parser','目录解析'),'nav[epub:type=toc]',t('Read nesting and links','读取层级、标题与链接')));
  let model=word(12,87,t('Reading order','连续翻页顺序'),16,'text',610);
  const pageWidth=(cw-34)/2;
  ['s0_text','s1_text'].forEach((id,i)=>{
    const x=12+i*(pageWidth+9);
    model+=rect(x,100,pageWidth,78,i?'violet':'blue',5)+word(x+9,128,i?'02':'01',19,'text',620)
      +rect(x+9,138,pageWidth-24,3,'muted',1)+word(x+9,165,id,13,'text',480,'start',true);
  });
  model+=word(12,214,t('Table of contents','分层目录'),16,'text',610);
  for(const [i,parent,child] of [[0,t('Light','光'),t('At a window','窗边')],[1,t('Shade','影'),t('At the edge','边缘')]]){
    const y=236+50*i;model+=rect(13,y-9,6,6,i?'plum':'indigo',2)+word(25,y,parent,14,'text',580)
      +'<path d="M28 '+(y+5)+'v11h9" fill="none" stroke="var(--muted)"/>'+word(43,y+21,child,14,'muted');
  }
  model+=word(12,353,t('Manifest resources','清单内的资源'),16,'text',610)+word(12,380,t('2 chapters · 2 source nav files','2 份章节 · 2 份原卷目录'),13,'muted')+word(12,401,t('1 collection nav file','1 份合订本目录'),13,'muted');
  art+=panel(2,'green',t('Publication model','逻辑出版物'),t('What the reader can address','阅读器可定位的对象'),model);
  return [height,art];
}
drawEditions(dir,{book},projectPalette);
