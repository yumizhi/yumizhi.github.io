import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const baseProps = (size = 16, strokeWidth = 1.65): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

/* ---------- Academic & Engineering Platform Icons ---------- */

export function ScholarIcon({ size = 16, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M12 3 2 9l10 6 10-6-10-6Z" />
      <path d="M6 11.5V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5" />
      <path d="M21 9.5v5" />
    </svg>
  );
}

export function GitHubIcon({ size = 16, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
    </svg>
  );
}

export function ArxivIcon({ size = 16, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="m5 5 14 14" />
      <path d="M19 5 5 19" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

export function OrcidIcon({ size = 16, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 10.2v5.3" />
      <circle cx="8.5" cy="7.8" r=".5" fill="currentColor" stroke="none" />
      <path d="M12 10.2h2a2.65 2.65 0 0 1 0 5.3h-2v-5.3Z" />
    </svg>
  );
}

export function BibtexIcon({ size = 15, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M8 4H6.5A2 2 0 0 0 4.5 6v3.5A2 2 0 0 1 2.5 11.5a2 2 0 0 1 2 2V17a2 2 0 0 0 2 2H8" />
      <path d="M16 4h1.5a2 2 0 0 1 2 2v3.5a2 2 0 0 0 2 2 2 2 0 0 0-2 2V17a2 2 0 0 1-2 2H16" />
      <circle cx="12" cy="11.5" r=".75" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PdfIcon({ size = 15, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2.5V8h5.5" />
      <path d="M8.5 13.5h7" />
      <path d="M8.5 17h4.5" />
    </svg>
  );
}

export function NotionIcon({ size = 15, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M9 16V8l6 8V8" />
    </svg>
  );
}

export function DoiIcon({ size = 15, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 8.5v7" />
      <path d="M9.5 12h1.2a1.75 1.75 0 0 1 0 3.5H9.5" />
      <circle cx="15.2" cy="13.75" r="1.75" />
    </svg>
  );
}

/* ---------- Duotone Navigation Icons ---------- */

export function NavHomeIcon({ size = 17, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path className="icon-duotone-fill" d="M4 10.5 12 3.5l8 7V19.5a1 1 0 0 1-1 1h-4.5v-5.5h-5v5.5H5a1 1 0 0 1-1-1Z" stroke="none" />
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V19.5a1 1 0 0 0 1 1h3.5v-5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5.5H18a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

export function NavResearchIcon({ size = 17, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path className="icon-duotone-fill" d="M6.5 3H19.5v14H6.5A2.5 2.5 0 0 0 4 19.5v-14A2.5 2.5 0 0 1 6.5 3Z" stroke="none" />
      <path d="M4 19.5v-14A2.5 2.5 0 0 1 6.5 3H19.5v18H6.5a2.5 2.5 0 0 1 0-5H19.5" />
      <path d="M8.5 7.5h7" />
    </svg>
  );
}

export function NavProjectsIcon({ size = 17, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path className="icon-duotone-fill" d="M3.5 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" stroke="none" />
      <path d="M3.5 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7Z" />
    </svg>
  );
}

export function NavWritingIcon({ size = 17, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path className="icon-duotone-fill" d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8.5 17.5 4.5 18.5l1-4Z" stroke="none" />
      <path d="M12.5 20h7.5" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8.5 17.5 4.5 18.5l1-4 11-11Z" />
    </svg>
  );
}

export function NavResourcesIcon({ size = 17, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <rect className="icon-duotone-fill" x="5" y="4.5" width="4.5" height="14.5" rx="1" stroke="none" />
      <rect className="icon-duotone-fill" x="9.5" y="4.5" width="4.5" height="14.5" rx="1" stroke="none" />
      <path d="M3.5 19.5h17" />
      <path d="M5 19.5v-14a1 1 0 0 1 1-1h3.5v15" />
      <path d="M9.5 4.5H14v15" />
      <path d="m14 7 4-1 2.5 13.5" />
    </svg>
  );
}

export function NavCvIcon({ size = 17, className, ...props }: IconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path className="icon-duotone-fill" d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8L14 2.5Z" stroke="none" />
      <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2.5V8h5.5" />
      <path d="M8.5 13h7" />
      <path d="M8.5 17h4.5" />
    </svg>
  );
}
