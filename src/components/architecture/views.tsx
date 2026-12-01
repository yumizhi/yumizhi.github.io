import type { CSSProperties, ReactNode } from 'react';
import { asset } from '@/lib/paths';
import { landscapes, type Language, type Project } from './landscapes';
import type { Subject } from './subjects';
import './views.css';

export function ArchitectureLandscape({ project, language, linked = false }: { project: Project; language: Language; linked?: boolean }) {
  const { rows, pillar } = landscapes[project];
  const name = (id: string | undefined, label: ReactNode) => linked && id
    ? <a href={'#' + id}>{label}</a> : label;
  return <div className="atlas-surface"><div className="atlas-grid">
    {rows.map((row, index) => {
      const beside = index + 1 >= pillar.start && index + 1 <= pillar.end;
      const style = { '--band-row': index + 1, '--band-column': beside ? '1' : '1 / -1' } as CSSProperties;
      return <div className="atlas-band" data-tone={row.tone} key={row.name.en} style={style}>
        <div className="atlas-label">{name(row.section, row.name[language])}</div>
        {row.groups ? <div className="atlas-groups">{row.groups.map(group =>
          <div className="atlas-group" data-tone={group.tone} key={group.name.en}>
            <div className="atlas-group-name">{name(group.section, group.name[language])}</div>
            <div className="atlas-stack">{group.cells.map(cell => <span key={cell.en}>{cell[language]}</span>)}</div>
          </div>)}</div> :
          <div className="atlas-cells" data-count={row.cells?.length}>{row.cells?.map(cell => <span key={cell.en}>{cell[language]}</span>)}</div>}
      </div>;
    })}
    <aside className="atlas-pillar" aria-label={pillar.scope[language]} style={{ '--pillar-rows': pillar.start + ' / ' + (pillar.end + 1) } as CSSProperties}>
      <div className="atlas-pillar-name">{name(pillar.section, pillar.name[language])}</div>
      <small>{pillar.scope[language]}</small>
      <div>{pillar.cells.map(cell => <span key={cell.en}>{cell[language]}</span>)}</div>
    </aside>
  </div></div>;
}

export function VectorView({ file, language, title }: { file: string; language: Language; title: string }) {
  const path = asset('/images/architecture/' + file + '-' + language);
  return <picture className="atlas-vector">
    <source media="(max-width: 36rem)" srcSet={path + '-narrow.svg'} />
    <img src={path + '.svg'} alt={title} loading="lazy" />
  </picture>;
}

export function SubjectView({ subject, language }: { subject: Subject; language: Language }) {
  const { diagram } = subject;
  if (diagram.type === 'native-interface') {
    const zh = language === 'zh';
    const operators = [
      ['embed', zh ? '像素与标识 → 带水印像素' : 'Pixels + token → marked pixels'],
      ['decode', zh ? '像素 → 有效性与帧字节' : 'Pixels → validity + frame bytes'],
      ['compare_rgb', zh ? '成对像素 → 误差与 PSNR' : 'Pixel pair → errors + PSNR'],
      ['difference_rgb', zh ? '成对像素 → 逐通道绝对差' : 'Pixel pair → channel differences'],
    ];
    return <div className="atlas-interface">
      <div className="atlas-adapter"><strong>{zh ? 'Python 媒体适配器' : 'Python media adapter'}</strong>
        <span>{zh ? 'Pillow 解码与方向校正 · RGB8 · 文件编码' : 'Pillow decode and orientation · RGB8 · file encoding'}</span></div>
      <div className="atlas-abi"><span>PyO3</span><span>{zh ? '像素缓冲区、宽与高' : 'Pixel buffers, width and height'}</span></div>
      <div className="atlas-kernels"><strong>{zh ? 'Rust 数值算子' : 'Rust numerical kernels'}</strong>
        <dl>{operators.map(([name, shape]) => <div key={name}><dt><code>{name}</code></dt><dd>{shape}</dd></div>)}</dl>
      </div>
    </div>;
  }
  if (diagram.type === 'volume-model') {
    const zh = language === 'zh';
    return <div className="atlas-schema">
      <div className="atlas-schema-head"><strong>MergeRecord</strong><code>epub-merge-tool/v1</code></div>
      <div className="atlas-relation"><code>sources[]</code><span>{zh ? '每个来源卷对应一项' : 'One entry per source volume'}</span></div>
      <div className="atlas-schema-volume"><strong>RecordedSource</strong><span>basename · opf_path</span>
        <dl>{[
          ['files[]', zh ? '原文件 href 与合订目标 merged_href' : 'Original href and collection destination merged_href'],
          ['spine[]', zh ? '引用本卷文件标识的有序序列' : 'Ordered references to file IDs in this volume'],
          ['toc[]', zh ? '目录标题、目标与层级深度' : 'Contents labels, targets and nesting depth'],
          ['reference_edits?', zh ? '按文件保存修改位置与原始文本' : 'Edit positions and original strings, keyed by file'],
        ].map(([key, value]) => <div key={key}><dt><code>{key}</code></dt><dd>{value}</dd></div>)}</dl>
      </div>
    </div>;
  }
  if (diagram.type === 'deployment') {
    const zh = language === 'zh';
    return <div className="atlas-host"><strong>{zh ? '同一台 Compose 主机' : 'One Compose host'}</strong>
      <div className="atlas-host-services">
        <div data-tone="control"><strong>{zh ? '网页服务容器' : 'Web service container'}</strong><code>src/server.js</code><span>{zh ? '成员入口与运行登记' : 'Member access and run admission'}</span></div>
        <div data-tone="native"><strong>{zh ? '工作进程容器' : 'Worker container'}</strong><code>src/platform/worker.js</code><span>{zh ? '运行认领与步骤执行' : 'Run claims and step execution'}</span></div>
      </div>
      <div className="atlas-mount"><strong>{zh ? '共享数据卷' : 'Shared data volume'}</strong><code>agent-data → /data</code><span>{zh ? 'SQLite 执行记录' : 'SQLite execution records'}</span></div>
    </div>;
  }
  if (diagram.type === 'vector') return <VectorView file={diagram.asset} language={language} title={subject.title[language]} />;
  if (diagram.type === 'components') return <div className="atlas-components">
    {diagram.boundaries.map(boundary => <div className="atlas-boundary" data-tone={boundary.tone} key={boundary.name.en}>
      <strong>{boundary.name[language]}</strong><dl>{boundary.entries.map(([label, description]) =>
        <div key={label.en}><dt>{label[language]}</dt><dd>{description[language]}</dd></div>)}</dl>
    </div>)}
  </div>;
  if (diagram.type === 'records') return <table className="atlas-table">
    <thead><tr>{diagram.columns.map(label => <th key={label.en} scope="col">{label[language]}</th>)}</tr></thead>
    <tbody>{diagram.entries.map(([field, meaning]) => <tr key={field.en}><th scope="row">{field[language]}</th><td>{meaning[language]}</td></tr>)}</tbody>
  </table>;
  return <ol className="atlas-pipeline">{diagram.stages.map(([label, text]) =>
    <li key={label.en}><strong>{label[language]}</strong><span>{text[language]}</span></li>)}</ol>;
}
