'use client';
import { usePathname } from 'next/navigation';
import { ViewTransition, type ReactNode } from 'react';

export default function Template({ children }: { children: ReactNode }) {
  const path = usePathname();
  const reader = /^\/(research|projects)\/[\w-]+(?:\/architecture)?\/?$/.test(path);
  const page = <div key={path} data-reader-route={reader} className="site-page-enter">{children}</div>;
  // Readers own a narrower participant. Their live toolbar stays outside the
  // snapshot and remains a hit target while the article is still moving.
  if (reader) return page;
  return <ViewTransition key={path} name="route-page" default="none" share="route-surface" enter="route-surface" exit="route-surface">{page}</ViewTransition>;
}
