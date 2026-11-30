import type { Paper } from './content';

export type CitationFormat = 'bibtex' | 'apa' | 'gbt';

const fullVenues: Record<string, string> = {
  NeurIPS: 'Advances in Neural Information Processing Systems (NeurIPS)',
  PAKDD: 'Pacific-Asia Conference on Knowledge Discovery and Data Mining (PAKDD)',
  IJCNN: 'International Joint Conference on Neural Networks (IJCNN)',
};

function formatApaAuthor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  const last = parts[parts.length - 1];
  const initials = parts.slice(0, -1).map(part => `${part[0]?.toUpperCase() ?? ''}.`).join(' ');
  return `${last}, ${initials}`;
}

function formatGbtAuthor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name.toUpperCase();
  const last = parts[parts.length - 1].toUpperCase();
  const initials = parts.slice(0, -1).map(part => part[0]?.toUpperCase() ?? '').join(' ');
  return `${last} ${initials}`;
}

export function formatPaperCitation(paper: Paper, format: CitationFormat): string {
  if (format === 'bibtex') return paper.bibtex;

  const venue = fullVenues[paper.venue] ?? paper.venue;

  if (format === 'apa') {
    const formatted = paper.authors.map(formatApaAuthor);
    const authors =
      formatted.length > 1
        ? `${formatted.slice(0, -1).join(', ')}, & ${formatted[formatted.length - 1]}`
        : formatted[0] ?? '';
    const doiMatch = paper.bibtex.match(/doi=\{([^}]+)\}/);
    const suffix = doiMatch ? ` https://doi.org/${doiMatch[1]}` : paper.publisher ? ` ${paper.publisher}` : '';
    return `${authors} (${paper.year}). ${paper.title}. In ${venue}.${suffix}`;
  }

  // GB/T 7714-2015 conference proceeding format
  const gbtList = paper.authors.slice(0, 3).map(formatGbtAuthor);
  const gbtAuthors = paper.authors.length > 3 ? `${gbtList.join(', ')}, et al.` : `${gbtList.join(', ')}.`;
  return `${gbtAuthors} ${paper.title}[C]//${venue}. ${paper.year}.`;
}

export function downloadPaperBibtex(paper: Paper): void {
  const blob = new Blob([`${paper.bibtex}\n`], { type: 'application/x-bibtex;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${paper.slug}-${paper.year}.bib`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
