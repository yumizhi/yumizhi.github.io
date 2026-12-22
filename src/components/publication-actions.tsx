import { Button } from './ui/coss/button';
import { CitationPopover } from './citation-popover';
import { PdfIcon } from './icons/academic-icons';
import { ExternalArrowIcon } from './icons/animated-icons';
import { Localized } from './language';
import { TransitionLink } from './providers';
import { asset } from '@/lib/paths';
import type { Paper } from '@/lib/content';
import './publication-actions.css';

export function PublicationActions({ paper, fromHome = false, showRead = true }: { paper: Paper; fromHome?: boolean; showRead?: boolean }) {
  const href = `/research/${paper.slug}/${fromHome ? '?from=home' : ''}`;
  return <div className="publication-actions">
    {showRead && <Button variant="ghost" size="sm" className="publication-action"
      render={<TransitionLink href={href} />}>
      <Localized en="Read the study" zh="阅读研究" />
    </Button>}
    <Button variant="ghost" size="sm" className="publication-action publication-file"
      render={<a href={asset(paper.paper)} target="_blank" rel="noreferrer" />}>
      <PdfIcon size={14} />PDF
    </Button>
    <CitationPopover paper={paper} />
    {paper.code && <Button variant="ghost" size="sm" className="publication-action publication-file anim-icon-host"
      render={<a href={paper.code} target="_blank" rel="noreferrer" />}><Localized en="Code" zh="代码" /><ExternalArrowIcon size={13} /></Button>}
  </div>;
}
