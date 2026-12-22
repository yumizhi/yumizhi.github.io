'use client';

import type { ReactElement } from 'react';
import { ArrowUpRight, Presentation, Quote } from 'lucide-react';
import { DoiIcon, GitHubIcon, PdfIcon } from './icons/academic-icons';
import { Localized } from './language';
import { useMaterial } from './liquid-glass/use-material';
import './publication-actions.css';

type PaperActionVariant = 'primary' | 'code' | 'surface';

type PaperActionsBarProps = {
  venue: string;
  year: number;
  isOral?: boolean;
  pdfHref: string;
  codeHref?: string;
  posterPdfHref?: string;
  publisherHref?: string;
};

const glassVariantClasses: Record<PaperActionVariant, string> = {
  primary:
    'bg-[#1a181e] text-[#faf9fb] border border-black/[0.18] dark:bg-[#f2eff6] dark:text-[#16141a] dark:border-white/[0.18] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] focus-visible:ring-0',
  code:
    'bg-[#f3f1f6] text-[#1c1a20] border border-black/[0.10] dark:bg-[#23212a] dark:text-[#f2eff6] dark:border-white/[0.10] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] focus-visible:ring-0',
  surface:
    'bg-[#ffffff] text-[#1c1a20] border border-black/[0.11] dark:bg-[#1c1a23] dark:text-[#f2eff6] dark:border-white/[0.11] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] focus-visible:ring-0',
};

function PaperActionPill({
  kit,
  variant,
  children,
}: {
  kit: ReturnType<typeof useMaterial>;
  variant: PaperActionVariant;
  children: ReactElement;
}) {
  if (!kit) return children;
  return (
    <kit.GlassButton
      asChild
      material="tinted"
      size="sm"
      tempo="quick"
      className={glassVariantClasses[variant]}
    >
      {children}
    </kit.GlassButton>
  );
}

export function PaperActionsBar({
  venue,
  year,
  isOral = false,
  pdfHref,
  codeHref,
  posterPdfHref,
  publisherHref,
}: PaperActionsBarProps) {
  const kit = useMaterial();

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
      <PaperActionPill kit={kit} variant="primary">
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
      </PaperActionPill>
      {codeHref && (
        <PaperActionPill kit={kit} variant="code">
          <a
            className="pub-btn pub-btn--md pub-btn--code"
            target="_blank"
            rel="noreferrer"
            href={codeHref}
          >
            <GitHubIcon size={14} aria-hidden="true" />
            <Localized en="Code" zh="代码" />
            <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
          </a>
        </PaperActionPill>
      )}
      {posterPdfHref && (
        <PaperActionPill kit={kit} variant="surface">
          <a
            className="pub-btn pub-btn--md pub-btn--surface"
            target="_blank"
            rel="noreferrer"
            href={posterPdfHref}
          >
            <Presentation size={14} aria-hidden="true" />
            <Localized en="Poster PDF" zh="海报 PDF" />
            <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
          </a>
        </PaperActionPill>
      )}
      <PaperActionPill kit={kit} variant="surface">
        <a href="#citation" className="pub-btn pub-btn--md pub-btn--surface">
          <Quote size={14} aria-hidden="true" />
          <Localized en="Cite" zh="引用" />
        </a>
      </PaperActionPill>
      {publisherHref && (
        <PaperActionPill kit={kit} variant="surface">
          <a
            className="pub-btn pub-btn--md pub-btn--surface"
            href={publisherHref}
            target="_blank"
            rel="noreferrer"
          >
            <DoiIcon size={14} aria-hidden="true" />
            <Localized en="Publisher" zh="出版页面" />
            <ArrowUpRight size={13} className="pub-btn-ext" aria-hidden="true" />
          </a>
        </PaperActionPill>
      )}
    </div>
  );
}
