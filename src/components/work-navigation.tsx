'use client';

import { useMaterial, useMaterialMenu } from './liquid-glass/use-material';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, ChevronDown, X } from 'lucide-react';
import { useLanguage, Localized } from './language';
import { Menu, MenuLinkItem, MenuPopup, MenuTrigger } from './ui/coss/menu';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet';
import { papers, projects } from '@/lib/content';
import { basePath } from '@/lib/paths';
import './work-navigation.css';
import { toolbarExclusions } from './reading-glass';
import { ReaderMore } from './reader-toolbar';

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

const directories: Record<string, [string, string]> = {
  '': ['Home', '首页'], research: ['Research', '研究'], projects: ['Projects', '项目'],
  writing: ['Writing', '写作'], resources: ['Resources', '资源'], cv: ['CV', '简历'],
  about: ['CV', '简历'],
};

function returnLabel(path: string, language: 'en' | 'zh') {
  const [directory, slug, section] = path.split(/[?#]/, 1)[0].split('/').filter(Boolean);
  const work = catalogues[directory as WorkKind]?.find(item => item.slug === slug);
  if (work) return work.shortTitle + (section === 'architecture' ? language === 'zh' ? '架构' : ' architecture' : '');
  return directories[directory || '']?.[language === 'zh' ? 1 : 0] ?? (language === 'zh' ? '上一页' : 'Previous page');
}

function WorkBack({ kind, fallback }: { kind: WorkKind; fallback?: { href: string; title: string } }) {
  const pathname = usePathname();
  const { language } = useLanguage();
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
  const destination = from ? returnLabel(from, language) : fallback?.title ?? returnLabel(catalogue, language);
  const label = language === 'zh' ? '返回' + destination : 'Back to ' + destination;
  return <Link href={from || fallback?.href || catalogue} replace={!from} className="work-back" data-work-back title={label} aria-label={label}>
    <ArrowLeft size={16} aria-hidden="true"/><span className="work-source">{destination}</span><span className="work-back-label"><Localized en="Back" zh="返回" /></span>
  </Link>;
}

// The trigger belongs to the reader, but the sheet outlives that route.
const PresentSheet = createContext<(kind: WorkKind) => void>(() => {});

export function WorkSheetHost({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [sheet, setSheet] = useState<{ path: string; kind: WorkKind } | null>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;
  const kit = useMaterial(Boolean(sheet));
  useLayoutEffect(() => { setOpen(false); }, [path]);
  const trackSheet = useCallback((node: HTMLDivElement | null) => {
    if (node) kit?.followGlass(node);
    else if (!openRef.current) setSheet(null);
  }, [kit]);
  useEffect(() => {
    if (open || !sheet) return;
    const node = document.querySelector<HTMLElement>('.work-sheet');
    if (node) kit?.followGlass(node);
    const timer = window.setTimeout(() => {
      if (!openRef.current && !document.querySelector('.work-sheet')) setSheet(null);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [open, sheet, kit]);
  return <PresentSheet.Provider value={kind => setSheet({ path, kind })}>
    <Sheet open={open} onOpenChange={setOpen}>
      {children}
      {sheet && <SheetContent ref={trackSheet} data-glass-host={kit ? "" : undefined} className="work-sheet" side="bottom" showCloseButton={false}
        aria-describedby={undefined} onCloseAutoFocus={event => {
          if (path !== sheet.path) event.preventDefault();
        }}>
        {kit && <kit.GlassLayer surface="frosted" slack={{ x: 0, y: 120 }} except={toolbarExclusions} swell={false} pull={false}/>}
        <div className="work-sheet-scroll"><SheetOptions kind={sheet.kind} /></div>
      </SheetContent>}
    </Sheet>
  </PresentSheet.Provider>;
}

function useWorkOptions(kind: WorkKind) {
  const en = useLanguage().language === 'en';
  const path = usePathname().replace(/\/$/, '');
  const isCurrent = (item: Work) => path === '/' + kind + '/' + item.slug;
  const catalogueLabel = kind === 'research' ? (en ? 'All publications' : '全部论文') : (en ? 'All projects' : '全部项目');
  const catalogue = '/' + kind + '/';
  const row = (item: Work) => <><span className="work-option"><strong>{item.shortTitle}</strong><small>{en ? item.meta : item.metaZh}</small></span>
    {isCurrent(item) && <Check size={15} aria-hidden="true"/>}</>;
  return { en, catalogue, catalogueLabel, isCurrent, row };
}

function SheetOptions({ kind }: { kind: WorkKind }) {
  const { en, catalogue, catalogueLabel, isCurrent, row } = useWorkOptions(kind);
  const works = catalogues[kind];
  const title = kind === 'research' ? (en ? 'Papers' : '论文') : (en ? 'Projects' : '项目');
  return <>
    <div className="work-sheet-head"><SheetTitle>{title}</SheetTitle><SheetClose aria-label={en ? 'Close' : '关闭'}><X size={18}/></SheetClose></div>
    <ul>
      <li><Link className="work-catalogue" href={catalogue}>{catalogueLabel}</Link></li>
      {works.map(item => {
        const selected = isCurrent(item);
        const link = <Link href={`/${kind}/${item.slug}/`} data-work-picker
          aria-current={selected ? 'page' : undefined}
          onNavigate={selected ? event => event.preventDefault() : undefined}>{row(item)}</Link>;
        return <li key={item.slug}>{selected ? <SheetClose asChild>{link}</SheetClose> : link}</li>;
      })}
    </ul>
  </>;
}

function Picker({ kind, works, current }: { kind: WorkKind; works: Work[]; current: Work }) {
  const { language } = useLanguage();
  const en = language === 'en';
  const label = kind === 'research' ? (en ? 'Switch publication' : '切换论文') : (en ? 'Switch project' : '切换项目');
  const { catalogue, catalogueLabel, isCurrent, row } = useWorkOptions(kind);
  const content = <><span className="work-current" lang="en">{current.shortTitle}</span><ChevronDown size={14} aria-hidden="true"/></>;
  const name = current.shortTitle + ' · ' + label;
  const sheetLabel = kind === 'research' ? (en ? 'Switch paper' : '切换论文') : label;
  const presentSheet = useContext(PresentSheet);
  const glass = useMaterialMenu('grow');
  const [present, setPresent] = useState(false);
  return <>
    <Menu modal={false} onOpenChange={open => { if (open) setPresent(true); }}
      onOpenChangeComplete={open => { if (!open) setPresent(false); }}>
      <MenuTrigger className="work-picker work-picker-menu" id="work-picker-menu" aria-label={name} data-glass-host={present ? glass.host : undefined}>{present && glass.anchor}<span className="picker-label">{content}</span></MenuTrigger>
      <MenuPopup surface={glass.surface} className="work-menu" align="start" side="bottom" sideOffset={6} collisionAvoidance={{ side: 'flip', align: 'shift' }}>
        <MenuLinkItem className="work-catalogue" closeOnClick={false} render={<Link href={catalogue} />} label={catalogueLabel}>{catalogueLabel}</MenuLinkItem>
        {works.map((item, i) => <MenuLinkItem style={{'--glass-i': i+1} as React.CSSProperties} key={item.slug} closeOnClick={isCurrent(item)} render={<Link href={`/${kind}/${item.slug}/`} onNavigate={isCurrent(item) ? event => event.preventDefault() : undefined} data-work-picker/>}
          aria-current={isCurrent(item) ? 'page' : undefined} label={item.shortTitle}>{row(item)}</MenuLinkItem>)}
      </MenuPopup>
    </Menu>
    <SheetTrigger asChild><button className="work-picker work-picker-sheet" id="work-picker-sheet" type="button" aria-label={current.shortTitle + ' · ' + sheetLabel} title={name} onClick={() => presentSheet(kind)}><span className="work-current" lang="en">{current.shortTitle}</span><ChevronDown size={14} aria-hidden="true"/></button></SheetTrigger>
  </>;
}

export function WorkNavigation({ kind, slug, children, fallback }: {
  kind: WorkKind; slug: string; children: ReactNode; fallback?: { href: string; title: string };
}) {
  const { works, current } = neighbours(kind, slug);
  return <div className="work-reader-rail" role="group" aria-labelledby="reading-nav-label">
    <span id="reading-nav-label" className="sr-only"><Localized en="Reading navigation" zh="阅读导航" /></span>
    <WorkBack kind={kind} fallback={fallback} />
    <div className="work-browse"><Picker kind={kind} current={current} works={works} /></div>
    {children}
    <ReaderMore />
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
