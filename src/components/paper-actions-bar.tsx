'use client';

import { ArrowUpRight, Presentation, Quote } from 'lucide-react';
import { DoiIcon, GitHubIcon, PdfIcon } from './icons/academic-icons';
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
        PDF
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
          <Localized en="Code" zh="代码" />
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
          <Localized en="Poster PDF" zh="海报 PDF" />
          <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
        </a>
      )}
      <a href="#citation" className="pub-btn pub-btn--md pub-btn--secondary">
        <Quote size={14} aria-hidden="true" />
        <Localized en="Cite" zh="引用" />
      </a>
      {publisherHref && (
        <a
          className="pub-btn pub-btn--md pub-btn--secondary"
          href={publisherHref}
          target="_blank"
          rel="noreferrer"
        >
          <DoiIcon size={14} aria-hidden="true" />
          <Localized en="Publisher" zh="出版页面" />
          <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
