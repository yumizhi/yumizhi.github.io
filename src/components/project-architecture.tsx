'use client';

import { LayeredDiagram } from './layered-architecture';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Localized as Text } from './language';
import './project-architecture.css';

type FigureProps = {
  id: string;
  project?: string;
  title: { en: string; zh: string };
  caption: { en: string; zh: string };
  children: ReactNode;
};

export function Diagram({ id, project, title, caption, children }: FigureProps) {
  return (
    <figure className="architecture-figure" id={id} data-project={project} aria-labelledby={`${id}-label`}>
      <div className="architecture-plate">
        <p className="architecture-plate-label" id={`${id}-label`}><Text {...title} /></p>
        {children}
      </div>
      <figcaption><Text {...caption} /></figcaption>
    </figure>
  );
}

export function FlowArrow() {
  return <ArrowRight className="architecture-arrow" size={22} strokeWidth={1.5} aria-hidden="true" />;
}

const diagrams = {
  originmark: ['originmark-macro', 'originmark-media-core'],
  'epub-toolkit': ['epub-macro', 'epub-rewrite-core'],
  'personal-agent': ['agent-macro', 'agent-checkpoint-core'],
} as const;

export function ProjectArchitecture({ slug, subsystem = false }: { slug: keyof typeof diagrams; subsystem?: boolean }) {
  return <LayeredDiagram kind={diagrams[slug][subsystem ? 1 : 0]} />;
}
