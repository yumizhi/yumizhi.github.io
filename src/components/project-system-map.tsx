import type { ReactNode } from 'react';
import { Localized as T } from './language';

export type ProjectVisualKind = 'originmark' | 'epub-toolkit' | 'personal-agent';

function Node({ title, children }: { title: ReactNode; children: ReactNode }) {
  return <div className="arch-node"><strong>{title}</strong><span>{children}</span></div>;
}

function Layer({ role, children }: { role: ReactNode; children: ReactNode }) {
  return <div className="arch-layer"><div className="arch-role">{role}</div><div className="arch-circuit">{children}</div></div>;
}

// Coordinates are percentages of the circuit column, so wires meet node centers at any width.
const connectors = {
  down: { path: 'M50 0V22', ends: [50] },
  fork: { path: 'M50 0V10 M25 22V10H75V22', ends: [25, 75] },
  join: { path: 'M25 0V12H75V0 M50 12V22', ends: [50] },
  adapters: { path: 'M16.67 0V11H50V0 M33.33 11V22 M83.33 0V22', ends: [33.33, 83.33] },
  formats: { path: 'M33.33 0V11H83.33V0 M50 11V22', ends: [50] },
};
function Wire({ type = 'down' }: { type?: keyof typeof connectors }) {
  const {path, ends} = connectors[type];
  return <svg className="arch-wire" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
    <path d={path}/>
    {ends.map(x => <path key={x} d={`M${x - .8} 17 L${x} 22 L${x + .8} 17`}/>)}
  </svg>;
}

function OriginMap() {
  return <>
    <Layer role={<T en="Entry" zh="请求入口"/>}>
      <Node title={<T en="Studio → FastAPI" zh="工作台 → FastAPI"/>}><T en="Input artifact, operation and policy" zh="输入产物、操作与策略"/></Node>
      <Wire/>
    </Layer>
    <Layer role={<T en="Control plane" zh="控制平面"/>}>
      <Node title={<T en="Run & job ledger" zh="运行与任务账本"/>}><T en="PostgreSQL commits the job and outbox entry together" zh="PostgreSQL 同一事务写入任务与待发消息"/></Node>
      <Wire/>
      <Node title={<T en="Dispatcher → RabbitMQ" zh="派发器 → RabbitMQ"/>}><T en="The queue carries a job ID to the eligible worker" zh="队列将任务 ID 送到匹配的工作进程"/></Node>
      <Wire type="fork"/>
    </Layer>
    <Layer role={<T en="Compute plane" zh="计算平面"/>}>
      <div className="arch-pair">
        <Node title={<T en="Native CPU" zh="原生 CPU 计算"/>}><T en="Pillow RGB → PyO3 → Rust watermark kernels" zh="Pillow 输出 RGB，经 PyO3 交给 Rust 水印算子"/></Node>
        <Node title={<T en="Model runtimes" zh="模型运行时"/>}><T en="Isolated TIDE process or resident inference runtime" zh="独立 TIDE 进程或常驻推理运行时"/></Node>
      </div>
      <Wire type="join"/>
    </Layer>
    <Layer role={<T en="Persistence" zh="持久化"/>}>
      <Node title={<T en="Commit under the current lease" zh="凭当前租约提交结果"/>}><T en="PostgreSQL records execution. Object storage holds the media bytes." zh="PostgreSQL 记录执行状态，对象存储保存媒体字节。"/></Node>
    </Layer>
  </>;
}

function EpubMap() {
  return <>
    <Layer role={<T en="Entry points" zh="操作入口"/>}>
      <div className="arch-triple">
        <Node title={<T en="Browser" zh="浏览器"/>}>Web Worker</Node>
        <Node title="Node CLI"><T en="File streams" zh="文件流"/></Node>
        <Node title="Python CLI"><T en="Local files" zh="本地文件"/></Node>
      </div>
      <Wire type="adapters"/>
    </Layer>
    <Layer role={<T en="Archive engines" zh="归档引擎"/>}>
      <div className="arch-engines">
        <Node title="TypeScript"><T en="Shared merge, split and inspect modules" zh="浏览器与 Node 共享合并、拆分和检查模块"/></Node>
        <Node title="Python"><T en="Read and write volumes" zh="分卷读写"/></Node>
      </div>
      <Wire type="formats"/>
    </Layer>
    <Layer role={<T en="On-disk contract" zh="文件协议"/>}>
      <Node title={<T en="EPUB + merge record" zh="EPUB 与书内合并记录"/>}>META-INF/epub-merge-tool.json</Node>
      <Wire/>
    </Layer>
    <Layer role={<T en="Restored output" zh="还原输出"/>}>
      <Node title={<T en="Individual volumes" zh="独立分卷"/>}><T en="Restore each volume’s paths, spine and navigation" zh="按卷恢复资源路径、书脊顺序与目录"/></Node>
    </Layer>
  </>;
}

function WorkspaceMap() {
  return <>
    <Layer role={<T en="Entry points" zh="调用入口"/>}>
      <div className="arch-pair">
        <Node title={<T en="Web workspace" zh="网页工作台"/>}><T en="Member invocation" zh="成员调用应用"/></Node>
        <Node title={<T en="QQ / WeChat" zh="QQ / 微信"/>}><T en="Channel and sender binding" zh="渠道与发送者绑定"/></Node>
      </div>
      <Wire type="join"/>
    </Layer>
    <Layer role={<T en="Application plane" zh="应用控制面"/>}>
      <Node title={<T en="Resolve a published release" zh="解析已发布版本"/>}><T en="Bind member, deployment and request key to a run" zh="将成员、部署版本与请求键绑定到一次运行"/></Node>
      <Wire/>
    </Layer>
    <Layer role={<T en="Execution plane" zh="执行平面"/>}>
      <Node title={<T en="Workflow engine" zh="工作流引擎"/>}><T en="Claim a run, load the graph and dispatch the next node" zh="认领运行，读取版本化流程图，派发下一节点"/></Node>
      <Wire type="fork"/>
      <div className="arch-pair">
        <Node title={<T en="Model node" zh="模型节点"/>}><T en="Runtime adapter → model provider" zh="运行时适配器 → 模型服务"/></Node>
        <Node title={<T en="Connector node" zh="连接器节点"/>}><T en="Capability policy → tool call or approval" zh="能力策略 → 工具调用或等待审批"/></Node>
      </div>
      <Wire type="join"/>
    </Layer>
    <Layer role={<T en="Durable state" zh="持久状态"/>}>
      <Node title={<T en="SQLite step checkpoints" zh="SQLite 步骤检查点"/>}><T en="Artifact and inbox nodes commit their local output with the checkpoint" zh="产物与收件箱节点在提交本地输出时一并写入检查点"/></Node>
    </Layer>
  </>;
}

const maps = {
  originmark: {
    diagram: OriginMap, en: 'From job submission to compute', zh: '从任务提交到计算执行',
    caption: {en: 'Workers claim jobs from the ledger and fetch the input by object key and hash. The two compute paths are alternatives selected by the engine profile.', zh: '工作进程从账本认领任务，按对象键和哈希读取输入。计算层的两路是按引擎配置选择的执行路径。'},
  },
  'epub-toolkit': {
    diagram: EpubMap, en: 'Three entry points, two engines', zh: '三个入口，两套归档引擎',
    caption: {en: 'The browser worker and Node CLI import the same TypeScript operations. Python reads the same in-book record with its own implementation, so a collection can cross runtimes between merge and split.', zh: '浏览器 Worker 和 Node CLI 导入同一组 TypeScript 操作。Python 用自己的实现读取同一份书内记录，因此合并和拆分可以在两种运行环境中完成。'},
  },
  'personal-agent': {
    diagram: WorkspaceMap, en: 'From an invocation to a recorded step', zh: '从应用调用到步骤落盘',
    caption: {en: 'Studio publishes the graph before invocation. Within a run, the graph supplies node order and the worker checks its lease before committing. The branches show two node types the engine can dispatch.', zh: '调用之前，Studio 已发布工作流。运行中，流程图决定节点顺序，工作进程在提交前核对租约。分叉表示引擎可以派发的两类节点。'},
  },
};

export function LayeredDiagram({kind}: { kind: ProjectVisualKind }) {
  const { diagram: Diagram, en, zh, caption } = maps[kind];
  const id = kind + '-architecture';
  return <figure id={id} className="system-map struct-arch-figure" aria-labelledby={id + '-title'}>
    <h4 id={id + '-title'}><T en={en} zh={zh}/></h4>
    <div className="arch-map"><Diagram/></div>
    <figcaption><T {...caption}/>{kind === 'epub-toolkit' && <>{' '}<a href="https://github.com/yumizhi/lightweight_epub_merge_tool/blob/60707c4737cc39559a13a4b94b30a22ca37b1d4b/ts/src/merge-record.ts"><T en="Merge record format" zh="合并记录的格式定义"/></a></>}</figcaption>
  </figure>;
}
