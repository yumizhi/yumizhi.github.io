'use client';

import { useState } from 'react';
import { Localized, useLanguage } from './language';
import './system-figures.css';

export type ProjectVisualKind = 'originmark' | 'epub-toolkit' | 'personal-agent';
export type SubsystemPipelineKind = 'originmark-pipeline' | 'epub-pipeline' | 'agent-pipeline';
const copy = (en: string, zh: string) => ({ en, zh });

const systems = {
  originmark: {
    title: copy('Image provenance system', '图像溯源系统'),
    roles: [copy('Entry','接入'), copy('Dispatch','调度'), copy('Compute','执行'), copy('Storage','存储')],
    layers: [
      [
        copy('Studio and API', '工作台与 API'),
        copy(
          'Submission captures the project, input and selected policy. The API returns a run identifier so the client can follow progress independently of the worker.',
          '提交时记录项目、输入和选定的策略。API 返回运行编号，客户端据此观察进度，计算任务交给后台处理。',
        ),
      ],
      [
        copy('Dispatcher', '派发进程'),
        copy(
          'The dispatcher reads committed outbox rows and sends a job ID through RabbitMQ. An interrupted acknowledgement can produce a second delivery of the same ID.',
          '派发进程读取已经提交的 Outbox 记录，将任务编号发往 RabbitMQ。确认中断时，同一个编号可能被再次投递。',
        ),
      ],
      [
        copy('Media workers', '媒体工作进程'),
        copy(
          'A worker claims an eligible job, reads its input artifact and executes the selected media operation. A lease fence identifies which attempt may publish the result.',
          '工作进程认领可执行任务，读取输入产物并运行选中的媒体操作。租约围栏标识有权提交结果的执行尝试。',
        ),
      ],
      [
        copy('Ledger and artifacts', '任务账本与产物'),
        copy(
          'PostgreSQL records the run, job, attempts and events. Object storage holds the media bytes. The published record links the execution to the exact artifact.',
          'PostgreSQL 保存运行、任务、执行尝试和事件，对象存储保存媒体字节。发布记录将一次执行与具体产物关联。',
        ),
      ],
    ],
    caption: copy(
      'Dispatch and execution both consult the job ledger. Repeated delivery is safe only while the claim and final commit check the current job state.',
      '派发和执行都要读取任务账本。要让重复投递安全，认领和最终提交两个环节都需要检查当前任务状态。',
    ),
  },
  'epub-toolkit': {
    title: copy('EPUB processing in the browser', '浏览器中的 EPUB 处理架构'),
    roles: [copy('Interface','交互'), copy('Runtime','运行时'), copy('Compiler','编译'), copy('I/O','输入输出')],
    layers: [
      [
        copy('Reader workspace', '读者工作台'),
        copy(
          'Each mode holds its own input files, summary and result. Switching from Merge to Inspect keeps the original queue available.',
          '合并、拆分和检查各自保存输入文件、摘要与结果。切换到检查后，原合并队列仍可继续使用。',
        ),
      ],
      [
        copy('Worker lifecycle', 'Worker 生命周期'),
        copy(
          'A request carries its originating mode and ID. Cancelling terminates the active worker and invalidates its generation, so late progress cannot overwrite a later request.',
          '请求携带发起模式和编号。取消操作会终止当前 Worker 并使这一代任务失效，迟到的进度无法覆盖后续请求。',
        ),
      ],
      [
        copy('Archive engine', '归档引擎'),
        copy(
          'The engine maps source paths, pools eligible binary assets, checks document references and writes the output ZIP. Inspect can read the package and navigation without inflating every image.',
          '引擎映射来源路径，合并符合条件的二进制资源，检查文档引用，再写出 ZIP。检查阶段可读取包描述与导航，无需展开每张图片。',
        ),
      ],
      [
        copy('Files and output Blob', '文件与输出 Blob'),
        copy(
          'The worker returns an immutable Blob. The workspace can pass that result directly to Split or Inspect as a new input file.',
          'Worker 返回不可变 Blob。工作台可将它作为新输入直接交给拆分或检查，无需下载再上传。',
        ),
      ],
    ],
    caption: copy(
      'The browser holds the files throughout the operation. Parsing and archive work leave the UI thread, while the workspace retains control of cancellation and downloads.',
      '文件在整个操作期间都留在浏览器内。解析及归档由工作线程完成，界面仍能响应取消和下载操作。',
    ),
  },
  'personal-agent': {
    title: copy('Workflow execution and delivery', '工作流执行与投递架构'),
    roles: [copy('Entry','接入'), copy('Orchestration','编排'), copy('Execution','执行'), copy('Delivery','交付')],
    layers: [
      [
        copy('Studio and channels', '工作台与渠道'),
        copy(
          'Studio produces a release of a workflow. A web or messaging entry binds an invocation to an application and member before starting a run.',
          '工作台把工作流发布为版本。网页或消息入口先将调用绑定到应用与成员，再启动运行。',
        ),
      ],
      [
        copy('Run coordinator', '运行编排'),
        copy(
          'The coordinator tracks the release, step inputs and recorded outcomes. Those records make it possible to inspect a run after delivery or resume a pending action.',
          '编排层跟踪发布版本、步骤输入和已记录的结果。投递后仍能据此复查运行，也能继续处理等待中的操作。',
        ),
      ],
      [
        copy('Tools and model', '工具与模型'),
        copy(
          'A lookup yields source records. The model receives the context assembled for this run and can use the tools granted to the application.',
          '查询工具返回来源记录。模型读取本次运行组装的上下文，并在应用授予的工具范围内工作。',
        ),
      ],
      [
        copy('Artifacts and delivery', '产物与投递'),
        copy(
          'A completed note links to its sources. Delivery routes it to the recipient and records the outcome separately from generating the content.',
          '完成的笔记保留来源。投递环节将其路由到收件人，单独记录结果，因此内容生成与消息送达可以分别检查。',
        ),
      ],
    ],
    caption: copy(
      'A reading note has two histories. Sources explain its content, while the release, run and delivery record explain how it reached a member.',
      '阅读笔记保留两条线索：来源解释内容，发布版本、运行与投递记录解释它如何到达成员手中。',
    ),
  },
};
const pipelines = {
  'originmark-pipeline': {
    id: 'originmark-media-pipeline',
    title: copy('Recovering a job after lease expiry', '租约过期后的任务接管'),
    steps: [
      [
        copy('Claim', '认领'),
        copy(
          'Worker A claims the job with fence 4. Its heartbeat renews this attempt while the lease is valid.',
          '进程 A 以围栏版本 4 认领任务。租约有效期间，心跳可以为这次尝试续期。',
        ),
      ],
      [
        copy('Requeue', '重新入队'),
        copy(
          'After heartbeats stop, recovery can requeue the expired job. Worker B claims it and receives fence 5.',
          '心跳停止、租约过期后，恢复流程允许任务重新入队。进程 B 认领后获得版本 5。',
        ),
      ],
      [
        copy('Publish', '发布'),
        copy(
          'A may still finish computing. Its commit with fence 4 fails. B can publish while it owns fence 5 and the job is still eligible.',
          'A 可能仍能算出结果，但携带版本 4 的提交会失败。B 持有版本 5 且任务仍满足发布条件时，才可提交产物。',
        ),
      ],
    ],
  },
  'epub-pipeline': {
    id: 'epub-compiler-pipeline',
    title: copy('Two books link to the same font', '两本书引用同一个字体文件'),
    steps: [
      [
        copy('Plan paths', '规划路径'),
        copy(
          'Both books can contain Text/chapter.xhtml. Assign a distinct destination to each before copying documents so that links resolve in the correct source volume.',
          '两卷都可以含有 Text/chapter.xhtml。先为它们分配不同目标路径，后续复制文档时才能根据来源卷解析链接。',
        ),
      ],
      [
        copy('Pool assets', '合并资源'),
        copy(
          'Hash each eligible binary asset and compare its media type and SHA-256. Identical fonts share one output entry. Documents such as SVG stay separate because their internal links depend on location.',
          '对符合条件的二进制资源计算哈希，同时比对媒体类型与 SHA-256。相同字体共用一个输出条目。SVG 等文档带有位置相关的内部链接，需要分别处理。',
        ),
      ],
      [
        copy('Rewrite links', '重写引用'),
        copy(
          'Resolve each CSS font URL from the source stylesheet, map it to the pooled destination, then express it relative to the output stylesheet. Split uses the merge record to restore volume ownership.',
          '先相对原样式表解析字体 URL，再映射到共享目标，最后相对输出样式表写出新路径。拆分时依据合并记录恢复每卷的资源归属。',
        ),
      ],
    ],
  },
  'agent-pipeline': {
    id: 'agent-checkpoint-pipeline',
    title: copy('Following one tool result into a note', '沿着一次工具查询追踪阅读笔记'),
    steps: [
      [
        copy('Bind release', '绑定版本'),
        copy(
          'The entry resolves the member and application release. Subsequent edits in Studio belong to a draft until a release is published.',
          '入口解析成员身份和应用发布版本。工作台中的后续编辑属于草稿，需要发布才能形成新的运行版本。',
        ),
      ],
      [
        copy('Read source', '读取来源'),
        copy(
          'A scoped connector reads its declared source and returns a record with a source reference. The run can retain that reference alongside the step result.',
          '受限连接器从声明的来源读取记录，返回数据和来源引用。运行记录可将该引用与步骤结果一起保留。',
        ),
      ],
      [
        copy('Deliver note', '投递笔记'),
        copy(
          'The assembled note carries the reference into the member’s inbox. Inspecting the run connects a delivered statement to the lookup that supplied it.',
          '组装后的笔记携带引用进入成员收件箱。回看运行记录，可以从收到的具体表述追溯到提供依据的那次查询。',
        ),
      ],
    ],
  },
};

export function LayeredDiagram({ kind }: { kind: ProjectVisualKind }) {
  const [selected, select] = useState(0);
  const system = systems[kind];
  const id = kind + '-architecture';
  return (
    <figure id={id} className="system-map struct-arch-figure" aria-labelledby={id + '-title'}>
      <h4 id={id + '-title'}>
        <Localized {...system.title} />
      </h4>
      <div className="system-tree" role="group" aria-labelledby={id + '-title'}>
        {system.layers.map(([name], i) => (
          <button
            key={name.en}
            onClick={() => select(i)}
            type="button"
            aria-pressed={selected === i}
            aria-controls={id + '-note'}
          >
            <span className="layer-role"><Localized {...system.roles[i]} /></span>
            <span><Localized {...name} /></span>
          </button>
        ))}
      </div>
      <div className="layer-note" id={id + '-note'} aria-live="polite">
        {system.layers.map(([name, note], i) => (
          <p key={name.en} data-selected={i === selected}>
            <strong>
              <Localized {...name} />
            </strong>{' '}
            <Localized {...note} />
          </p>
        ))}
      </div>
      <figcaption>
        <Localized {...system.caption} />
      </figcaption>
    </figure>
  );
}

export function SubsystemPipelineDiagram({ kind }: { kind: SubsystemPipelineKind }) {
  const spec = pipelines[kind];
  const { language } = useLanguage();
  return (
    <figure id={spec.id} className="subsystem-path struct-pipeline-figure">
      <figcaption>{spec.title[language]}</figcaption>
      <ol>
        {spec.steps.map(([label, text]) => (
          <li key={label.en}>
            <h4>
              <Localized {...label} />
            </h4>
            <p>
              <Localized {...text} />
            </p>
          </li>
        ))}
      </ol>
    </figure>
  );
}
