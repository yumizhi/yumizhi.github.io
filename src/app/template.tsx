'use client';
import { usePathname } from 'next/navigation';
import { type ReactNode } from 'react';

export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname();
  const reader = /^\/(research|projects)\/[\w-]+(?:\/architecture)?\/?$/.test(path);
  return <div data-reader-route={reader} className="site-page-enter">{children}</div>;
}
