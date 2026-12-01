'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { asset } from '@/lib/paths';
import { Localized } from './language';

type Arrival = { href: string; key?: string };
type EntryNavigation = { currentEntry: { key: string }; entries(): { key: string }[]; traverseTo(key: string): unknown };
const ReturnContext = createContext<Arrival | null>(null);

function navigation() {
  return (window as Window & { navigation?: EntryNavigation }).navigation;
}

export function ProjectReturnProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const previous = useRef<Arrival | null>(null);
  const projectEntry = useRef<{ path: string; from: Arrival | null } | null>(null);
  const [arrival, setArrival] = useState<Arrival | null>(null);
  useEffect(() => {
    const here = () => { previous.current = { href: location.href, key: navigation()?.currentEntry?.key }; };
    if (/\/projects\/[^/]+\/?$/.test(pathname)) {
      const referrer = document.referrer && new URL(document.referrer);
      const saved = history.state?.projectArrival;
      const previousPage = previous.current && new URL(previous.current.href).pathname !== location.pathname ? previous.current : null;
      const candidate = previousPage ??
        (referrer && referrer.origin === location.origin && referrer.pathname !== location.pathname ? { href: referrer.href } : null);
      const fromArchitecture = candidate && new URL(candidate.href).pathname === location.pathname.replace(/\/?$/, '/architecture/');
      let from = candidate;
      if (fromArchitecture) from = projectEntry.current?.path === location.pathname ? projectEntry.current.from : null;
      if (saved?.path === location.pathname) from = saved.from;
      projectEntry.current = { path: location.pathname, from };
      setArrival(from);
      history.replaceState({ ...history.state, projectArrival: { path: location.pathname, from } }, '');
    } else setArrival(null);
    here();
    window.addEventListener('hashchange', here);
    document.addEventListener('click', here, true);
    return () => {
      window.removeEventListener('hashchange', here);
      document.removeEventListener('click', here, true);
    };
  }, [pathname]);
  return <ReturnContext.Provider value={arrival}>{children}</ReturnContext.Provider>;
}

export function ProjectReturn() {
  const arrival = useContext(ReturnContext);
  return <a className="project-return" href={arrival?.href ?? asset('/projects/')} onClick={event => {
    const nav = navigation();
    if (arrival?.key && nav?.entries().some(entry => entry.key === arrival.key) &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      nav.traverseTo(arrival.key);
    }
  }}><ArrowLeft size={16} aria-hidden="true" />{arrival
    ? <Localized en="Back" zh="返回上一页" />
    : <Localized en="All projects" zh="返回项目列表" />}</a>;
}
