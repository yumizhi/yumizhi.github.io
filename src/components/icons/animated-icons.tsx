'use client';

import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';
import './icons.css';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

/* 1. Copy -> Check smooth morphing icon */
export function CopyCheckIcon({
  copied,
  size = 15,
  className,
  ...props
}: IconProps & { copied: boolean }) {
  return (
    <span className={cn('anim-copy-wrap', className)} style={{ width: size, height: size }} aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="anim-copy-glyph"
        data-copied={copied || undefined}
        {...props}
      >
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15H4.5a2 2 0 0 1-2-2V4.5a2 2 0 0 1 2-2H13a2 2 0 0 1 2 2V5" />
      </svg>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="anim-check-glyph"
        data-copied={copied || undefined}
      >
        <path className="anim-check-path" d="M20 6 9.5 17 4.5 12" />
      </svg>
    </span>
  );
}

/* 2. Sun <-> Moon rotational morph icon */
export function ThemeToggleIcon({
  dark,
  size = 18,
  className,
  ...props
}: IconProps & { dark: boolean }) {
  return (
    <span className={cn('anim-theme-wrap', className)} style={{ width: size, height: size }} aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="anim-theme-sun"
        data-active={dark || undefined}
        {...props}
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="anim-theme-moon"
        data-active={!dark || undefined}
      >
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
    </span>
  );
}

/* 3. Search lens hover wiggle icon */
export function SearchAnimatedIcon({ size = 18, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('anim-search-icon', className)}
      {...props}
    >
      <g className="anim-search-lens">
        <circle cx="11" cy="11" r="7" />
        <path d="m20.5 20.5-4.1-4.1" />
      </g>
    </svg>
  );
}

/* 4. Dual-arrow external link icon (fly-out top-right, fly-in bottom-left) */
export function ExternalArrowIcon({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <span className={cn('anim-ext-wrap', className)} style={{ width: size, height: size }} aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="anim-ext-out"
      >
        <path d="M7 17 17 7" />
        <path d="M8 7h9v9" />
      </svg>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="anim-ext-in"
      >
        <path d="M7 17 17 7" />
        <path d="M8 7h9v9" />
      </svg>
    </span>
  );
}

/* 5. Download shaft drop-and-rebound icon */
export function DownloadAnimatedIcon({ size = 15, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('anim-dl-icon', className)}
      {...props}
    >
      <g className="anim-dl-shaft">
        <path d="M12 3.5v11.5" />
        <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      </g>
      <path d="M5 19.5h14" />
    </svg>
  );
}
