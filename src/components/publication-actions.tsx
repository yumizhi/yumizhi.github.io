import { CitationPopover } from './citation-popover';
import { GitHubIcon, PdfIcon } from './icons/academic-icons';
import { ExternalArrowIcon } from './icons/animated-icons';
import { Localized } from './language';
import { TransitionLink } from './providers';
import { asset } from '@/lib/paths';
import type { Paper } from '@/lib/content';
import './publication-actions.css';

export function PublicationActions({ paper, fromHome = false, showRead = true }: { paper: Paper; fromHome?: boolean; showRead?: boolean }) {
  const href = `/research/${paper.slug}/${fromHome ? '?from=home' : ''}`;
  return (
    <div className="publication-actions">
      {showRead && (
        <TransitionLink href={href} className="pub-btn pub-btn--sm pub-btn--ghost publication-action">
          <Localized en="Read the study" zh="阅读研究" />
        </TransitionLink>
      )}
      <a
        href={asset(paper.paper)}
        target="_blank"
        rel="noreferrer"
        className="pub-btn pub-btn--sm pub-btn--ghost publication-action publication-file"
      >
        <PdfIcon size={13.5} aria-hidden="true" />
        <span>PDF</span>
      </a>
      <CitationPopover paper={paper} />
      {paper.code && (
        <a
          href={paper.code}
          target="_blank"
          rel="noreferrer"
          className="pub-btn pub-btn--sm pub-btn--ghost publication-action publication-file anim-icon-host"
        >
          <GitHubIcon size={13.5} aria-hidden="true" />
          <span><Localized en="Code" zh="代码" /></span>
          <ExternalArrowIcon size={12} />
        </a>
      )}
    </div>
  );
}
