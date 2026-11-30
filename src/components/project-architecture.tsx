'use client';

import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Localized as Text } from './language';
import { LayeredDiagram, type ProjectVisualKind } from './layered-architecture';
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

export function ProjectArchitecture({ slug }: { slug: string }) {
  if (slug === 'originmark' || slug === 'epub-toolkit' || slug === 'personal-agent') {
    return <LayeredDiagram kind={slug as ProjectVisualKind} />;
  }
  return null;
}
