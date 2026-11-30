import type { TechDiagramRef } from '@/lib/tech-posts';
import { Localized } from './language';
import './layered-architecture.css';

type Label = string | readonly [string, string];

function LabelText({ value }: { value: Label }) {
  return typeof value === 'string' ? value : <Localized en={value[0]} zh={value[1]} />;
}

const macro = {
  'originmark-macro': {
    input: 'OriginMark Platform', control: ['Control Plane · Python / TypeScript', '控制面 · Python / TypeScript'],
    subtitle: ['Business Services · Durable Execution · Version Routing', '业务服务 · 持久化执行 · 版本路由'],
    core: ['Native Compute', 'Rust 原生计算'], native: ['Rust Media Pipeline', 'Classical Watermark', 'Metrics / SIMD', 'WASM / Native SDK'],
    runtime: ['Neural Compute', '神经计算运行时'], compute: ['PyTorch / CUDA', 'TrustMark / PixelSeal', 'TIDE / Diffusion', 'Ray Serve / Batching'],
    output: 'PostgreSQL · RabbitMQ · Object Storage',
    caption: ['The control plane routes each job to native media processing or neural inference and records its result.', '控制面将任务分派给原生媒体管线或神经推理服务，并记录执行结果。'],
  },
  'epub-macro': {
    input: ['EPUB Toolkit · Source volumes', 'EPUB Toolkit · 源卷册'], control: ['Browser Workspace · TypeScript', '浏览器工作区 · TypeScript'],
    subtitle: ['Volume order · Merge options · Request identity', '卷册顺序 · 合并选项 · 请求标识'],
    core: ['Archive Core', '归档核心'], native: [['Package parsing','包结构解析'],['Path namespaces','路径命名空间'],['Asset pooling','资源去重'],['Merge record','合并记录']],
    runtime: ['Worker Runtime','Worker 运行时'], compute: [['Request fencing','请求围栏'],['Progress events','进度事件'],['Cancellation','取消请求'],['Result handoff','结果交付']],
    output: ['Unified EPUB · Restored volumes','EPUB 合集 · 还原卷册'],
    caption: ['Archive rewriting runs in a worker while the workspace tracks the active request.', '归档重写在 Worker 中执行，工作区跟踪当前请求。'],
  },
  'agent-macro': {
    input: ['Personal Agent · Schedule / Chat','Personal Agent · 定时任务 / 对话'], control: ['Workflow Orchestration','工作流编排'],
    subtitle: ['Group scope · Pinned definition · Step dispatch','群组作用域 · 固定版本 · 步骤调度'],
    core: ['SQLite Checkpoint Core','SQLite 检查点核心'], native: [['Pinned snapshots','固定快照'],['Step leases','步骤租约'],['Fenced commits','围栏提交'],['Citation records','引用记录']],
    runtime: ['Execution Runtime','执行运行时'], compute: [['Scoped retrieval','作用域检索'],['Stateless Pi turns','无状态 Pi 调用'],['Write approvals','写入审批'],['Child runs','子运行']],
    output: ['Cited inbox reports · Run history','带引用的收件箱报告 · 运行历史'],
    caption: ['Durable checkpoints connect individual runtime steps to the report and its evidence.', '持久化检查点将各运行步骤与最终报告及其证据关联起来。'],
  },
} as const;

const micro = {
  'originmark-media-core': {
    input: ['Encoded Image Bytes','原始编码图像字节'], core: ['Rust Media Core','Rust 媒体核心'],
    start: ['Decode · Normalize · Image Buffer','解码 · 归一化 · 图像缓冲区'], parallel: [['Watermark','水印'],['Transform','变换'],['Metrics','指标']],
    end: ['Encode · Pixel Integrity · Media Metadata','编码 · 像素完整性 · 媒体元数据'], traits: ['Bounded memory · Batch execution · Parallelism','有界内存 · 批量执行 · 多核并行'],
    output: ['Python Orchestration / PyTorch / C2PA','Python 编排 / PyTorch / C2PA'],
    caption: ['Three operations share one normalized image buffer before encoding.', '三类操作共享归一化图像缓冲区，随后统一编码。'],
  },
  'epub-rewrite-core': {
    input: ['Source Volume Archives','源卷册归档'], core: ['Deterministic Rewrite Core','确定性重写核心'],
    start: ['Parse OPF Manifest, Spine & Navigation','解析 OPF 清单、书脊与导航'], parallel: [['Namespace Paths','分配路径命名空间'],['Pool Identical Assets','相同资源去重'],['Rewrite Relative URIs','重写相对 URI']],
    end: ['Emit Unified Nav & META-INF/merge-record.json','生成统一导航与 META-INF/merge-record.json'], traits: ['Single-pass URI codec · Request-fenced Worker · Lossless split','单次 URI 编解码 · 请求围栏 Worker · 无损拆分'],
    output: ['EPUBCheck-Validated Omnibus / Restored Volumes','EPUBCheck 验证合集 / 还原卷册'],
    caption: ['The merge record preserves the mapping from the combined archive back to its source volumes.', '合并记录保留了合集归档到各源卷册的映射。'],
  },
  'agent-checkpoint-core': {
    input: ['Scheduled Trigger or Bound Chat Request','定时触发或绑定的对话请求'], core: ['SQLite Checkpoint Engine','SQLite 检查点引擎'],
    start: ['Claim Step Lease & Resolve Pinned Snapshot','领取步骤租约并解析固定快照'], parallel: [['Scoped Retrieval','作用域检索'],['Stateless Pi Turn','无状态 Pi 调用'],['Write Approval Gate','写入审批']],
    end: ['Fenced Step Commit & Citation Attachment','围栏提交步骤并附加引用'], traits: ['Crash-safe resume · Idempotent child runs · Group-isolated memory','崩溃恢复 · 子运行幂等 · 群组记忆隔离'],
    output: ['Cited Inbox Report & Auditable Run Trace','带引用的收件箱报告与可审计运行记录'],
    caption: ['Each completed step attaches its evidence to the checkpoint used for recovery.', '每个已完成步骤都将证据附加到用于恢复的检查点。'],
  },
} as const;

function Connector({ branches, merge = false }: { branches?: 2 | 3; merge?: boolean }) {
  return <div aria-hidden="true" className={'layer-wire' + (branches ? ' branch-' + branches : '') + (merge ? ' merge' : '')}><i /></div>;
}

function Plane({ title, items, color }: { title: Label; items: readonly Label[]; color: string }) {
  return <div className={'layer-node ' + color}><strong><LabelText value={title} /></strong>
    {items.map(item => <div className="layer-pill" key={String(item)}><LabelText value={item} /></div>)}</div>;
}

export function LayeredDiagram({ kind }: { kind: TechDiagramRef }) {
  const platform = kind in macro ? macro[kind as keyof typeof macro] : undefined;
  const pipeline = kind in micro ? micro[kind as keyof typeof micro] : undefined;
  const data = platform ?? pipeline!;
  return <figure className="layered-diagram" data-diagram={kind}>
    <div className="layer-plate">
      <div className="layer-node slate"><LabelText value={data.input} /></div><Connector />
      {platform && <>
        <div className="layer-node blue"><strong><LabelText value={platform.control} /></strong><small><LabelText value={platform.subtitle} /></small></div>
        <Connector branches={2} />
        <div className="layer-peers"><Plane color="peach" title={platform.core} items={platform.native} /><Plane color="sage" title={platform.runtime} items={platform.compute} /></div>
        <Connector branches={2} merge />
      </>}
      {pipeline && <>
        <div className="layer-node peach"><strong><LabelText value={pipeline.core} /></strong>
          <div className="layer-pill"><LabelText value={pipeline.start} /></div><Connector branches={3} />
          <div className="layer-parallel">{pipeline.parallel.map(item => <div key={item[0]} className="layer-pill"><LabelText value={item} /></div>)}</div>
          <Connector branches={3} merge /><div className="layer-pill"><LabelText value={pipeline.end} /></div>
          <small><LabelText value={pipeline.traits} /></small></div><Connector />
      </>}
      <div className={'layer-node ' + (platform ? 'slate' : 'blue')}><LabelText value={data.output} /></div>
    </div><figcaption><LabelText value={data.caption} /></figcaption>
  </figure>;
}
