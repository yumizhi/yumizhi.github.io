'use client';

import { Localized, useLanguage } from './language';
import './system-figures.css';

export { LayeredDiagram, type ProjectVisualKind } from './project-system-map';
export type SubsystemPipelineKind = 'originmark-pipeline' | 'epub-pipeline' | 'agent-pipeline';
const copy = (en: string, zh: string) => ({ en, zh });

const pipelines = {
  'originmark-pipeline': {
    id: 'originmark-lease-recovery',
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
