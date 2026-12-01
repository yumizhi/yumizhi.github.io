'use client';

import { useState } from 'react';
import { Expand, ExternalLink, X } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog';
import { LensRefraction } from './ui/cupertino/glass-optics';
import { PillSwitch } from './pill-switch';
import { asset } from '@/lib/paths';
import { useLanguage } from './language';
import './system-figures.css';

export type ProjectVisualKind = 'originmark' | 'epub-toolkit' | 'personal-agent';
export type SubsystemKind = 'native' | 'invocation' | 'ownership' | 'recovery';
const figures = {
  originmark: [
    ['OriginMark’s control and compute planes', 'FastAPI records the job and its outbox entry in the same PostgreSQL transaction. A dispatcher sends the ID through RabbitMQ. The worker reads the image from object storage, checks its digest and calls the selected engine. Publication checks the claim and lease before updating the ledger.'],
    ['OriginMark 的控制平面与计算平面', 'FastAPI 在同一笔 PostgreSQL 事务中登记任务与待发消息。派发器只向 RabbitMQ 发送任务编号。工作进程凭存储键读取原图、核对摘要，再按任务配置选用引擎。提交结果时要核对认领版本与租约，即这个进程在限定时间内处理任务的资格。'],
  ],
  'epub-toolkit': [
    ['Where the three entry points meet', 'Browser and Node share the TypeScript engine. Python implements the same archive contract. The point of interoperability is the book on disk. Either engine can use its embedded record to restore the volumes.'],
    ['三个入口在何处汇合', '浏览器和 Node 共用 TypeScript 引擎，Python 独立实现同一文件协议。跨语言交接发生在磁盘上的合订本。两端都能读取书内记录，恢复各卷。'],
  ],
  'personal-agent': [
    ['From a member request to a checkpoint', 'A member requests a task. The application fixes the version to execute and the worker follows that version’s steps. A checkpoint is the saved result of one step. It lets another worker continue the run. A delivery step can send the finished note back to the member.'],
    ['从成员请求到步骤检查点', '成员发起请求后，应用确定本次执行的版本，工作进程按该版本的流程处理任务。检查点是一份已保存的步骤结果，接手的进程可以据此继续。流程包含投递步骤时，写好的笔记会回到成员收件箱。'],
  ],
  native: [
    ['From encoded image to native kernel', 'Pillow checks and decodes the input. The native adapter accepts RGB pixels, dimensions and a profile. The Rust extension embeds a token or reads a frame. File encoding and credential signing follow their own paths.'],
    ['从图像文件到原生算子', 'Pillow 检查并解码文件。原生适配器将 RGB 像素、尺寸与配置交给 Rust 扩展，由对应的算子嵌入标识或读取水印帧。文件编码和凭据签名各有独立的处理环节。'],
  ],
  invocation: [
    ['The identity of one model call', 'The queue narrows the set of eligible workers. The invocation ID pairs a reply with a particular attempt. Lease ownership decides whether that attempt may commit. These checks concern three different boundaries.'],
    ['一次模型调用的身份', '队列限定哪些工作进程可以接单，调用标识将返回值配对到某次尝试，租约决定这次尝试能否提交。这三次检查分别发生在路由、进程通信和持久化边界。'],
  ],
  ownership: [
    ['Two names for the same font', 'The example assumes matching media types and identical bytes. Pooling saves the font once. Splitting follows each volume’s own record, so two different names can be restored from the shared payload.'],
    ['同一字体的两个文件名', '图中两份字体的媒体类型与内容字节相同，合订时可以共用一份数据。拆分按各自来源卷的记录执行，同一份共享字体便能还原成两个不同名称。'],
  ],
  recovery: [
    ['Three outcomes of a running step', 'An approval gate can suspend the run. A committed last step finishes it. A lost response after a dispatched external effect calls for reconciliation. The figure selects these transitions from the larger state machine.'],
    ['执行中步骤的三种去向', '审批门可以挂起运行；末步成功提交后，运行结束；已派发的外部动作若失去回执，则需要核对结果。这里选取了完整状态机中语义不同的三条路径。'],
  ],
};

type FigureKind = keyof typeof figures;
const groups: Record<ProjectVisualKind, readonly FigureKind[]> = {
  originmark: ['originmark', 'native', 'invocation'],
  'epub-toolkit': ['epub-toolkit', 'ownership'],
  'personal-agent': ['personal-agent', 'recovery'],
};
const shortLabels: Record<FigureKind, [string, string]> = {
  originmark: ['Platform', '平台总览'], native: ['Pixels', '像素处理'], invocation: ['Model call', '模型调用'],
  'epub-toolkit': ['Engines', '归档引擎'], ownership: ['File paths', '资源路径'],
  'personal-agent': ['Member request', '成员请求'], recovery: ['Run states', '运行状态'],
};

function Graphic({ kind, language, title }: { kind: FigureKind; language: string; title: string }) {
  const path = asset('/images/architecture/' + kind + '-' + language);
  return <picture>
    <source media="(max-width: 36rem)" srcSet={path + '-narrow.svg'} />
    <img src={path + '.svg'} alt={title} loading="lazy" />
  </picture>;
}

export function SystemFigure({ kind }: { kind: ProjectVisualKind | SubsystemKind }) {
  const { language } = useLanguage();
  const [title, caption] = figures[kind][language === 'zh' ? 1 : 0];
  const overview = kind === 'originmark' || kind === 'epub-toolkit' || kind === 'personal-agent';
  const id = kind === 'native' ? 'originmark-media-pipeline' : kind + (overview ? '-architecture' : '-diagram');
  const [selected, setSelected] = useState<FigureKind>(kind);
  const local = language === 'zh' ? 1 : 0;
  const [viewerTitle, viewerCaption] = figures[selected][local];
  const group = Object.values(groups).find(items => items.includes(kind))!;
  const openLabel = (local ? '放大查看 · ' : 'Enlarge diagram · ') + title;
  return (
    <figure id={id} className={'system-map ' + (overview ? 'struct-arch-figure' : 'subsystem-figure')} aria-labelledby={id + '-title'}>
      <h4 id={id + '-title'}>{title}</h4>
      <Dialog onOpenChange={open => { if (open) setSelected(kind); }}>
        <DialogTrigger asChild>
          <button type="button" className="system-plate" aria-label={openLabel}>
            <Graphic kind={kind} language={language} title={title} />
            <span className="plate-expand"><Expand size={15} /></span>
          </button>
        </DialogTrigger>
        <DialogContent className="diagram-reader" showCloseButton={false}>
          <div className="diagram-reader-head">
            <DialogTitle>{viewerTitle}</DialogTitle>
            <DialogClose className="reader-glass diagram-dismiss" aria-label={local ? '关闭图解' : 'Close diagram'}>
              <LensRefraction /><X size={18} />
            </DialogClose>
          </div>
          <div className="diagram-reader-body">
            <Graphic kind={selected} language={language} title={viewerTitle} />
            <DialogDescription aria-live="polite">{viewerCaption}</DialogDescription>
          </div>
          <div className="diagram-reader-tools">
            <PillSwitch label={local ? '项目图解' : 'Project diagrams'} value={selected} onChange={setSelected}
              items={group.map(value => ({value, label: shortLabels[value][local]}))} />
            <a href={asset('/images/architecture/' + selected + '-' + language + '.svg')} target="_blank" rel="noreferrer" aria-label={local ? '打开矢量原图' : 'Open vector original'} title={local ? '打开矢量原图' : 'Open vector original'}><ExternalLink size={16} /></a>
          </div>
        </DialogContent>
      </Dialog>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export const LayeredDiagram = SystemFigure;
