'use client';

import { PublicationActions } from './publication-actions';
import { site, type Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { TransitionLink } from './providers';
import { TideCover } from './research-experiment/tide-cover';
import { SparseStudyCover } from './research-experiment/sparse-covers';
import { Localized } from './language';
import { PaperTitle } from './paper-title';
import { handlePlateSheenMove } from './plate-sheen';

export function ResearchArt({ paper, detail = false }: { paper: Paper; detail?: boolean }) {
  if (!paper.image) return null;
  return (
    <img
      className={detail ? 'detail-figure' : undefined}
      src={asset(paper.image)}
      width={paper.imageWidth}
      height={paper.imageHeight}
      alt={paper.imageAlt}
      loading={detail ? undefined : 'lazy'}
    />
  );
}

export function ResearchCard({ paper }: { paper: Paper; sharedLayout?: boolean }) {
  const href = `/research/${paper.slug}/`;
  return (
    <article
      className={`research-card ${paper.image ? '' : 'text-publication'}`}
      data-testid={`research-card-${paper.slug}`}
      data-paper={paper.slug}
    >
      {paper.image && (
        <div className="research-visual">
          <TransitionLink transitionTypes={['browse']}
            href={href}
            className="research-plate-link plate-sheen-frame"
            onPointerMove={handlePlateSheenMove}
            tabIndex={-1}
            aria-hidden="true"
          >
            <span className="sr-only">
              <Localized en={`Read ${paper.shortTitle}`} zh={`阅读 ${paper.shortTitle}`} />
            </span>
            {paper.slug === 'tide' ? (
              <TideCover priority />
            ) : (
              <SparseStudyCover study={paper.slug === 'sasbo' ? 'sasbo' : 'sam'} />
            )}
          </TransitionLink>
        </div>
      )}
      <div className="research-caption">
        <p className="paper-meta">
          <span className="venue-name">{paper.venue} {paper.year}</span>
          {paper.slug === 'sasbo' && (
            <span className="presentation-type"> · <Localized en="Oral" zh="口头报告" /></span>
          )}
        </p>
        <h2 lang="en">
          <TransitionLink transitionTypes={['browse']} href={href}>
            <PaperTitle>{paper.title}</PaperTitle>
          </TransitionLink>
        </h2>
        <p className="authors" lang="en">
          {paper.authors.map((name, index) => (
            <span key={name}>
              {index > 0 ? ', ' : ''}
              {name === site.name ? <strong>{name}</strong> : name}
            </span>
          ))}
        </p>
        <p className="paper-summary">
          <Localized en={paper.summary} zh={paper.summaryZh ?? paper.summary} />
        </p>
        <PublicationActions paper={paper} showRead={false} />
      </div>
    </article>
  );
}
