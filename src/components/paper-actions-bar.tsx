'use client';

import { ArrowUpRight, Presentation } from 'lucide-react';
import { BibtexIcon, DoiIcon, GitHubIcon, PdfIcon } from './icons/academic-icons';
import { Localized } from './language';
import './publication-actions.css';

type PaperActionsBarProps = {
  venue: string;
  year: number;
  isOral?: boolean;
  pdfHref: string;
  codeHref?: string;
  posterPdfHref?: string;
  publisherHref?: string;
};

export function PaperActionsBar({
  venue,
  year,
  isOral = false,
  pdfHref,
  codeHref,
  posterPdfHref,
  publisherHref,
}: PaperActionsBarProps) {
  return (
    <div className="tide-paper-actions">
      <span className="tide-venue">
        {venue} {year}
        {isOral && (
          <>
            {' · '}
            <Localized en="Oral" zh="口头报告" />
          </>
        )}
      </span>
      <a
        className="pub-btn pub-btn--md pub-btn--primary"
        target="_blank"
        rel="noreferrer"
        href={pdfHref}
      >
        <PdfIcon size={14} aria-hidden="true" />
        <span>PDF</span>
        <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
      </a>
      {codeHref && (
        <a
          className="pub-btn pub-btn--md pub-btn--secondary"
          target="_blank"
          rel="noreferrer"
          href={codeHref}
        >
          <GitHubIcon size={14} aria-hidden="true" />
          <span><Localized en="Code" zh="代码" /></span>
          <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
        </a>
      )}
      {posterPdfHref && (
        <a
          className="pub-btn pub-btn--md pub-btn--secondary"
          target="_blank"
          rel="noreferrer"
          href={posterPdfHref}
        >
          <Presentation size={14} aria-hidden="true" />
          <span><Localized en="Poster PDF" zh="海报 PDF" /></span>
          <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
        </a>
      )}
      {publisherHref && (
        <a
          className="pub-btn pub-btn--md pub-btn--secondary"
          href={publisherHref}
          target="_blank"
          rel="noreferrer"
        >
          <DoiIcon size={14} aria-hidden="true" />
          <span><Localized en="Publisher" zh="出版页面" /></span>
          <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
        </a>
      )}
      <a href="#citation" className="pub-btn pub-btn--md pub-btn--ghost">
        <BibtexIcon className="citation-braces" size={13.5} aria-hidden="true" />
        <span><Localized en="Cite" zh="引用" /></span>
      </a>
    </div>
  );
}
