'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Expand, ExternalLink, X } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog';
import { LensRefraction } from './ui/cupertino/glass-optics';
import { PillSwitch } from './pill-switch';
import { asset } from '@/lib/paths';
import { useLanguage } from './language';
import { ArchitectureLandscape, SubjectView, VectorView } from './architecture/views';
import { landscapes, type Language, type Project } from './architecture/landscapes';
import { subjects } from './architecture/subjects';
import './system-figures.css';

export type ProjectVisualKind = Project;
export type SubsystemKind = 'native' | 'invocation' | 'ownership' | 'recovery';
const figures = {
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

type FigureKind = Project | keyof typeof figures;
function isProject(kind: FigureKind): kind is Project { return kind in landscapes; }
function figureText(kind: FigureKind, language: Language) {
  if (isProject(kind)) return [landscapes[kind].title[language], landscapes[kind].description[language]];
  return figures[kind][language === 'zh' ? 1 : 0];
}
const groups: Record<ProjectVisualKind, readonly FigureKind[]> = {
  originmark: ['originmark', 'native', 'invocation'],
  'epub-toolkit': ['epub-toolkit', 'ownership'],
  'personal-agent': ['personal-agent', 'recovery'],
};
const shortLabels: Record<FigureKind, [string, string]> = {
  originmark: ['Platform', '平台总览'], native: ['Pixels', '像素处理'], invocation: ['Model call', '模型调用'],
  'epub-toolkit': ['Engines', '归档引擎'], ownership: ['File paths', '资源路径'],
  'personal-agent': ['Platform', '平台总览'], recovery: ['Run states', '运行状态'],
};

function Graphic({ kind, language, title }: { kind: FigureKind; language: Language; title: string }) {
  if (isProject(kind)) return <ArchitectureLandscape project={kind} language={language} />;
  if (kind === 'native') return <SubjectView subject={subjects.originmark.find(s => s.id === 'native')!} language={language} />;
  return <VectorView file={kind} language={language} title={title} />;
}

export function SystemFigure({ kind }: { kind: ProjectVisualKind | SubsystemKind }) {
  const { language } = useLanguage();
  const [title, caption] = figureText(kind, language);
  const overview = isProject(kind);
  const id = kind === 'native' ? 'originmark-media-pipeline' : kind + (overview ? '-architecture' : '-diagram');
  const [selected, setSelected] = useState<FigureKind>(kind);
  const local = language === 'zh' ? 1 : 0;
  const [viewerTitle, viewerCaption] = figureText(selected, language);
  const group = Object.values(groups).find(items => items.includes(kind))!;
  const project = group[0] as Project;
  const documentPath = '/projects/' + project + '/architecture/';
  const isStructural = isProject(selected) || selected === 'native';
  const documentHref = documentPath + (selected === 'native' ? '#native' : '');
  const linkLabel = isStructural ? (local ? '查看架构文档' : 'Read architecture document') : (local ? '打开矢量原图' : 'Open vector original');
  const openLabel = (local ? '放大查看 · ' : 'Enlarge diagram · ') + title;
  return (
    <figure id={id} className={'system-map ' + (overview ? 'struct-arch-figure' : 'subsystem-figure')} aria-labelledby={id + '-title'}>
      <h4 id={id + '-title'}>{title}</h4>
      <Dialog onOpenChange={open => { if (open) setSelected(kind); }}>
        <div className="system-graphic">
          <Graphic kind={kind} language={language} title={title} />
          <DialogTrigger asChild>
            <button type="button" className="system-plate" aria-label={openLabel}>
              <span className="plate-expand"><Expand size={15} /></span>
            </button>
          </DialogTrigger>
        </div>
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
            {isStructural ? <Link href={documentHref} aria-label={linkLabel} title={linkLabel}><ArrowRight size={16} /></Link>
              : <a href={asset('/images/architecture/' + selected + '-' + language + '.svg')} target="_blank" rel="noreferrer" aria-label={linkLabel} title={linkLabel}><ExternalLink size={16} /></a>}
          </div>
        </DialogContent>
      </Dialog>
      <figcaption>{caption}{overview && <Link className="atlas-map-link" href={documentPath}>{local ? '展开子系统架构' : 'Explore subsystem architecture'} <ArrowRight size={14}/></Link>}</figcaption>
    </figure>
  );
}

export const LayeredDiagram = SystemFigure;
