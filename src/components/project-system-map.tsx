'use client';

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
    ['Matching a model response to its invocation', 'The queue narrows the set of eligible workers. The invocation ID pairs a reply with a particular attempt. Lease ownership decides whether that attempt may commit. These checks concern three different boundaries.'],
    ['模型调用与响应校验', '队列限定哪些工作进程可以接单，调用标识将返回值配对到某次尝试，租约决定这次尝试能否提交。这三次检查分别发生在路由、进程通信和持久化边界。'],
  ],
  ownership: [
    ['Volume paths and a shared font', 'The example assumes matching media types and identical bytes. Pooling saves the font once. Splitting follows each volume’s own record, so two different names can be restored from the shared payload.'],
    ['分卷路径与共享字体', '图中两份字体的媒体类型与内容字节相同，合订时可以共用一份数据。拆分按各自来源卷的记录执行，同一份共享字体便能还原成两个不同名称。'],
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
  return <figure id={id} className={'system-map ' + (overview ? 'struct-arch-figure' : 'subsystem-figure')} aria-labelledby={id + '-title'}>
    <h4 id={id + '-title'}>{title}</h4>
    <Graphic kind={kind} language={language} title={title} />
    <figcaption>{caption}</figcaption>
  </figure>;
}

export const LayeredDiagram = SystemFigure;
