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

export function ProjectCaseFlow({ slug, steps, title }: { slug: string; steps: ProjectStep[]; title: Bilingual }) {
  return <figure className="case-flow detail-figure" data-project-trace={slug}>
    <figcaption><Text {...title} /></figcaption>
    {slug === 'epub-toolkit' ? <ArchivePaths steps={steps} /> :
      <ol className="watch-events">{steps.map(step => <li key={step.id} data-case-step={step.id}>
        <strong><Text {...step.label} /></strong><p><Text {...step.body} /></p><small><Text {...step.output} /></small>
      </li>)}</ol>}
  </figure>;
}
