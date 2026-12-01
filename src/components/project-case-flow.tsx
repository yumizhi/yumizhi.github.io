import { Localized as Text } from './language';
import type { Bilingual, ProjectStep } from '@/lib/project-chapters';

function ArchivePaths({ steps }: { steps: ProjectStep[] }) {
  return <ol className="archive-trace">{steps.map(step =>
    <li key={step.id} data-case-step={step.id}>
      <strong><Text {...step.label} /></strong>
      <dl>{['A', 'B'].map((volume, i) => <div key={volume}>
        <dt><Text en="Volume" zh="卷" /> {volume}</dt>
        <dd><code>{step.id === 'merge' && <>v{i + 1}/<wbr /></>}chapters/<wbr />01.xhtml</code></dd>
      </div>)}</dl>
      <p><Text {...step.body} /></p><small><Text {...step.output} /></small>
    </li>)}</ol>;
}

function EvidenceReadings({ steps }: { steps: ProjectStep[] }) {
  return <dl className="evidence-readings">{steps.map(step => <div key={step.id} data-case-step={step.id}>
    <dt><Text {...step.label} /></dt><dd><p><Text {...step.body} /></p><small><Text {...step.output} /></small>
    {step.id === 'verify' && <div className="verdict-reading">
      <strong><Text en="Original unsigned TIDE file" zh="原始未签名 TIDE 文件" /></strong>
      <dl className="origin-verdict">
        <dt><Text en="Watermark" zh="水印" /></dt><dd><Text en="Detected" zh="已检出" /></dd>
        <dt><Text en="Signature" zh="签名" /></dt><dd><Text en="No credential" zh="无凭证" /></dd>
        <dt><Text en="Issuer trust" zh="签发者信任" /></dt><dd><Text en="Not evaluated" zh="未评估" /></dd>
      </dl>
    </div>}</dd>
  </div>)}</dl>;
}

export function ProjectCaseFlow({ slug, steps, title }: { slug: string; steps: ProjectStep[]; title: Bilingual }) {
  return <figure className="case-flow detail-figure" data-project-trace={slug}>
    <figcaption><Text {...title} /></figcaption>
    {slug === 'epub-toolkit' ? <ArchivePaths steps={steps} /> :
      slug === 'originmark' ? <EvidenceReadings steps={steps} /> :
      <ol className="watch-events">{steps.map(step => <li key={step.id} data-case-step={step.id}>
        <strong><Text {...step.label} /></strong><p><Text {...step.body} /></p><small><Text {...step.output} /></small>
      </li>)}</ol>}
  </figure>;
}
