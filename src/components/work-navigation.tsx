'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLanguage, Localized } from './language';
import { Menu, MenuLinkItem, MenuPopup, MenuTrigger } from './ui/coss/menu';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet';
import { papers, projects } from '@/lib/content';
import { basePath } from '@/lib/paths';
import './work-navigation.css';

export type WorkKind = 'research' | 'projects';
type Work = { slug: string; title: string; shortTitle: string; meta: string; metaZh: string };
const catalogues: Record<WorkKind, Work[]> = {
  research: papers.map(({ slug, title, shortTitle, venue, year }) => ({ slug, title, shortTitle, meta: venue + ' ' + year, metaZh: venue + ' ' + year })),
  projects: projects.map(({ slug, title, category, categoryZh }) => ({ slug, title, shortTitle: title, meta: category, metaZh: categoryZh ?? category })),
};

function neighbours(kind: WorkKind, slug: string) {
  const works = catalogues[kind];
  const index = works.findIndex(item => item.slug === slug);
  return { works, current: works[index], previous: works[index - 1], next: works[index + 1] };
}

function WorkBack({ kind }: { kind: WorkKind }) {
  const pathname = usePathname();
  const catalogue = '/' + kind + '/';
  const [from, setFrom] = useState('');
  useEffect(() => {
    const value = history.state?.publicationOrigin?.url;
    if (typeof value === 'string') {
      const url = new URL(value, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) {
        setFrom(url.pathname.slice(basePath.length) + url.search + url.hash);
        return;
      }
    }
    setFrom('');
  }, [pathname]);
  return <Link href={from || catalogue} replace={!from} className="work-back" data-work-back>
    <ArrowLeft size={14} aria-hidden="true"/><Localized en="Back" zh="返回"/>
  </Link>;
}

function Picker({ kind, works, current }: { kind: WorkKind; works: Work[]; current: Work }) {
  const { language } = useLanguage();
  const en = language === 'en';
  const title = kind === 'research' ? (en ? 'Papers' : '论文') : (en ? 'Projects' : '项目');
  const label = kind === 'research' ? (en ? 'Switch publication' : '切换论文') : (en ? 'Switch project' : '切换项目');
  const visibleTitle = kind === 'research' ? <Localized en="Papers" zh="论文"/> : <Localized en="Projects" zh="项目"/>;
  const content = <>{visibleTitle}<ChevronDown size={13} aria-hidden="true"/></>;
  const row = (item: Work) => <><span className="work-option"><strong>{item.shortTitle}</strong><small>{en ? item.meta : item.metaZh}</small></span>
    {current.slug === item.slug && <Check size={15} aria-hidden="true"/>}</>;
  return <>
    <Menu>
      <MenuTrigger className="work-picker work-picker-menu" id="work-picker-menu" aria-label={title + ' · ' + label + ' · ' + current.shortTitle}>{content}</MenuTrigger>
      <MenuPopup className="work-menu" align="end" sideOffset={8}>
        {works.map(item => <MenuLinkItem key={item.slug} render={<Link href={`/${kind}/${item.slug}/`} onNavigate={item.slug === current.slug ? event => event.preventDefault() : undefined} data-work-picker/>}
          aria-current={current.slug === item.slug ? 'page' : undefined} label={item.shortTitle}>{row(item)}</MenuLinkItem>)}
      </MenuPopup>
    </Menu>
    <Sheet>
      <SheetTrigger asChild><button className="work-picker work-picker-sheet" id="work-picker-sheet" type="button" aria-label={title + ' · ' + label + ' · ' + current.shortTitle}>{content}</button></SheetTrigger>
      <SheetContent className="work-sheet" side="bottom" showCloseButton={false} aria-describedby={undefined}>
        <div className="work-sheet-head"><SheetTitle>{title}</SheetTitle><SheetClose aria-label={en ? 'Close' : '关闭'}><X size={18}/></SheetClose></div>
        <ul>{works.map(item => <li key={item.slug}><SheetClose asChild><Link href={`/${kind}/${item.slug}/`} onNavigate={item.slug === current.slug ? event => event.preventDefault() : undefined} data-work-picker
          aria-current={current.slug === item.slug ? 'page' : undefined}>{row(item)}</Link></SheetClose></li>)}</ul>
      </SheetContent>
    </Sheet>
  </>;
}

export function WorkNavigation({ kind, slug, children }: { kind: WorkKind; slug: string; children: ReactNode }) {
  const { language } = useLanguage();
  const en = language === 'en';
  const { works, current, previous, next } = neighbours(kind, slug);
  const adjacent = (item: Work | undefined, forward: boolean) => {
    const Icon = forward ? ChevronRight : ChevronLeft;
    const label = forward ? (en ? 'Next' : '下一篇') : (en ? 'Previous' : '上一篇');
    if (!item) return <span className="work-direction unavailable" aria-hidden="true"><Icon size={16}/></span>;
    return <Link className="work-direction" data-work-adjacent id={forward ? 'work-next' : 'work-previous'} href={`/${kind}/${item.slug}/`}
      rel={forward ? 'next' : 'prev'} aria-label={label + ' · ' + item.shortTitle} title={label + ' · ' + item.shortTitle}><Icon size={16} aria-hidden="true"/></Link>;
  };
  return <div className="work-reader-rail" role="group" aria-label={en ? 'Reading navigation' : '阅读导航'}>
      <div className="work-locations"><WorkBack kind={kind}/>
        <Link className="work-catalogue" href={'/' + kind + '/'}>{kind === 'research' ? <Localized en="All publications" zh="全部论文"/> : <Localized en="All projects" zh="全部项目"/>}</Link>
      </div>
      <div className="work-browse">{adjacent(previous, false)}<Picker kind={kind} current={current} works={works}/>{adjacent(next, true)}</div>
      {children}
  </div>;
}

export function WorkFooter({ kind, slug }: { kind: WorkKind; slug: string }) {
  const { language } = useLanguage();
  const { previous, next } = neighbours(kind, slug);
  return <nav className="work-footer" aria-label={language === 'en' ? 'Adjacent works' : '相邻作品'}>
    {[previous, next].map((item, index) => item && <Link key={item.slug} href={`/${kind}/${item.slug}/`} data-work-footer id={index ? 'footer-next' : 'footer-previous'}
      rel={index ? 'next' : 'prev'}><small>{index ? <><Localized en="Next" zh="下一篇"/> <ArrowRight size={14}/></> : <><ArrowLeft size={14}/> <Localized en="Previous" zh="上一篇"/></>}</small>
      <strong lang="en">{item.title}</strong></Link>)}
  </nav>;
}
