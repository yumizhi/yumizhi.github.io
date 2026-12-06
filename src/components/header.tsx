'use client';

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { usePathname } from 'next/navigation';
import { useLinkStatus } from 'next/link';
import { useTheme } from 'next-themes';
import SiteSearch from './site-search';
import { Check, Languages, Menu, Monitor, Moon, Sun, X } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { Button } from './ui/coss/button';
import { Kbd } from './ui/coss/kbd';
import { SegmentedControl } from './ui/coss/segmented-control';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';
import {
  GitHubIcon,
  NavCvIcon,
  NavHomeIcon,
  NavProjectsIcon,
  NavResearchIcon,
  NavResourcesIcon,
  NavWritingIcon,
} from './icons/academic-icons';
import { ExternalArrowIcon, SearchAnimatedIcon } from './icons/animated-icons';
import { CopyEmailAction } from './copy-email';
import { TransitionLink } from './providers';
import { Localized, useLanguage } from './language';
import type { SearchItem } from '@/lib/search';


const drawerLanguages = [{ value: 'en', label: 'English' }, { value: 'zh', label: '中文' }] as const;
const themes = [
  { value: 'system', en: 'System', zh: '跟随系统', icon: Monitor },
  { value: 'light', en: 'Light', zh: '浅色', icon: Sun },
  { value: 'dark', en: 'Dark', zh: '深色', icon: Moon },
] as const;
const destinations = [
  { href: '/', en: 'Home', zh: '首页', icon: NavHomeIcon },
  { href: '/research/', en: 'Research', zh: '研究', icon: NavResearchIcon, primary: true },
  { href: '/projects/', en: 'Projects', zh: '项目', icon: NavProjectsIcon, primary: true },
  { href: '/writing/', en: 'Writing', zh: '写作', icon: NavWritingIcon },
  { href: '/resources/', en: 'Resources', zh: '资源', icon: NavResourcesIcon },
  { href: '/cv/', en: 'CV', zh: '简历', icon: NavCvIcon },
];

function sectionOf(path: string, href: string) {
  return href === '/' ? path === '/' : path === href.slice(0, -1) || path.startsWith(href);
}

function NavigationFeedback({ href, setPending }: { href: string; setPending: Dispatch<SetStateAction<string | null>> }) {
  const { pending } = useLinkStatus();
  const wasPending = useRef(false);
  const [delay, setDelay] = useState<'waiting' | 'long' | null>(null);

  useEffect(() => {
    if (!pending) {
      if (wasPending.current) setPending(target => target === href ? null : target);
      wasPending.current = false;
      setDelay(null);
      return;
    }
    wasPending.current = true;
    const show = window.setTimeout(() => setDelay('waiting'), 350);
    const extend = window.setTimeout(() => setDelay('long'), 4500);
    return () => { window.clearTimeout(show); window.clearTimeout(extend); };
  }, [pending, href, setPending]);

  return <span className="navigation-feedback" role="status">
    {pending && delay === 'waiting' && <Localized en="Opening…" zh="正在打开…" />}
    {pending && delay === 'long' && <Localized en="Still opening. Choose another page to cancel." zh="仍在打开。选择其他页面可取消。" />}
  </span>;
}

function AppearanceMenu({ theme, setTheme }: { theme: string; setTheme: (value: string) => void }) {
  const current = themes.find(option => option.value === theme) ?? themes[0];
  return (
    <DropdownMenu.Root>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenu.Trigger asChild>
            <Button variant="ghost" size="icon" className="header-preference appearance-trigger"
              aria-labelledby="header-appearance-label">
              {themes.map(({ value, icon: Icon }) => <Icon key={value} data-theme-option={value} size={18} aria-hidden="true" />)}
              <span className="sr-only" id="header-appearance-label">
                {themes.map(({ value, en, zh }) => (
                  <span key={value} data-theme-option={value}><Localized en={`Appearance: ${en}`} zh={`外观：${zh}`} /></span>
                ))}
              </span>
            </Button>
          </DropdownMenu.Trigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={8} className="nav-tooltip">
          <Localized en={`Appearance: ${current.en}`} zh={`外观：${current.zh}`} />
        </TooltipContent>
      </Tooltip>
      <DropdownMenu.Portal>
        <DropdownMenu.Content sideOffset={8} align="end" className="appearance-menu"
          aria-labelledby="header-appearance-label">
          <DropdownMenu.RadioGroup value={theme} onValueChange={setTheme}>
            {themes.map(({ value, en, zh, icon: Icon }) => (
              <DropdownMenu.RadioItem value={value} key={value} className="appearance-option">
                <Icon size={16} aria-hidden="true" />
                <Localized en={en} zh={zh} />
                <DropdownMenu.ItemIndicator className="appearance-check">
                  <Check size={15} aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function Header({ index }: { index: SearchItem[] }) {
  const { language, setLanguage } = useLanguage();
  const pathname = usePathname();
  const [pending, setPending] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const { theme, setTheme } = useTheme();
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const searchReturn = useRef<HTMLButtonElement>(null);
  const drawerReturn = useRef<HTMLButtonElement>(null);
  const openingSearchFromDrawer = useRef(false);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        const readerMore = document.querySelector<HTMLButtonElement>('#reader-more-trigger');
        searchReturn.current = readerMore?.offsetWidth ? readerMore : searchTrigger.current;
        if (document.querySelector('.site-drawer[data-state="open"]')) {
          openingSearchFromDrawer.current = true;
          setMenu(false);
        } else setOpen(previous => !previous);
      }
    };
    function openReaderMenu(event: Event) {
      drawerReturn.current = (event as CustomEvent<HTMLButtonElement>).detail;
      setMenu(true);
    }
    document.addEventListener('keydown', key);
    document.addEventListener('site-menu-request', openReaderMenu);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('site-menu-request', openReaderMenu);
    };
  }, []);

  useEffect(() => {
    setPending(null);
    setMenu(false);
    setOpen(false);
    setNavHidden(false);

    let reference = Math.max(0, window.scrollY);
    const update = () => {
      const top = Math.max(0, window.scrollY);
      const height = header.current?.offsetHeight ?? 0;
      if (top <= height || top < reference - 10) setNavHidden(false);
      else if (top > Math.max(reference + 10, height * 2)) setNavHidden(true);
      else return;
      reference = top;
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]);

  return <>
    <header ref={header} className="site-header" data-nav-hidden={navHidden && !open && !menu || undefined}>
      <span className="sr-only" id="main-navigation-label"><Localized en="Main navigation" zh="主导航" /></span>
      <div className="header-inner">
        <SegmentedControl render={<nav aria-labelledby="main-navigation-label" data-glass-selection="" />} className="site-rail reader-glass">
          {destinations.map(({ href, icon: Icon, en, zh, ...destination }, position) => (
            <TransitionLink
              key={href}
              className="destination"
              href={href}
              onNavigate={() => {
                if (href !== pathname && href.slice(0, -1) !== pathname) setPending(href);
              }}
              aria-labelledby={`destination-${position}`}
              aria-current={sectionOf(pathname, href) ? 'page' : undefined}
              data-selected={sectionOf(pending ?? pathname, href) || undefined}
              data-primary={'primary' in destination || undefined}
            >
              <Icon size={17} aria-hidden="true" />
              <span className="destination-label" id={`destination-${position}`}><Localized en={en} zh={zh} /></span>
              <NavigationFeedback href={href} setPending={setPending} />
            </TransitionLink>
          ))}
        </SegmentedControl>
        <div className="header-actions reader-glass">
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="language-switch header-preference" onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
                aria-labelledby="header-language-label">
                <Localized en="中文" zh="EN" />
                <span className="sr-only" id="header-language-label">
                  <Localized en="中文 (Switch to Chinese)" zh="EN (切换至英文)" />
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8} className="nav-tooltip">
              <Localized en="Switch to Chinese" zh="切换至英文" />
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                id="site-search-trigger"
                ref={searchTrigger}
                variant="ghost"
                size="icon"
                className="anim-icon-host"
                aria-labelledby="header-search-label"
                onClick={() => { searchReturn.current = searchTrigger.current; setOpen(true); }}
              >
                <SearchAnimatedIcon size={18} />
                <span className="compact-action-label"><Localized en="Search" zh="搜索" /></span>
                <span className="sr-only" id="header-search-label"><Localized en="Search site" zh="搜索站内内容" /></span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8} className="nav-tooltip">
              <Localized en="Search site" zh="站内搜索" />
              <Kbd className="nav-tooltip-kbd">Ctrl / ⌘ K</Kbd>
            </TooltipContent>
          </Tooltip>
          <AppearanceMenu theme={theme ?? 'system'} setTheme={setTheme} />
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="mobile-menu" aria-labelledby="header-more-label" onClick={() => { drawerReturn.current = null; }}>
                <Menu size={18} aria-hidden="true" />
                <Localized en="More" zh="更多" />
                <span id="header-more-label" className="sr-only">
                  <Localized en="More navigation options" zh="更多导航选项" />
                </span>
              </Button>
            </SheetTrigger>
            <SheetContent className="site-drawer" showCloseButton={false} aria-describedby={undefined}
              onCloseAutoFocus={event => {
                if (openingSearchFromDrawer.current) {
                  event.preventDefault();
                  openingSearchFromDrawer.current = false;
                  setOpen(true);
                } else if (drawerReturn.current?.isConnected) {
                  event.preventDefault();
                  drawerReturn.current.focus({ preventScroll: true });
                }
              }}>
              <div className="mobile-nav-heading">
                <SheetTitle><span id="drawer-navigation-label"><Localized en="Navigation" zh="导航" /></span></SheetTitle>
                <SheetClose className="drawer-close">
                  <X size={18} aria-hidden="true" />
                  <span className="sr-only"><Localized en="Close" zh="关闭" /></span>
                </SheetClose>
              </div>
              <nav className="sheet-nav" aria-labelledby="drawer-navigation-label">
                {drawerReturn.current && <button type="button" className="drawer-search" onClick={() => {
                  searchReturn.current = drawerReturn.current;
                  openingSearchFromDrawer.current = true;
                  setMenu(false);
                }}><SearchAnimatedIcon size={18} /><Localized en="Search site" zh="搜索站内内容" /></button>}
                {destinations.filter(destination => drawerReturn.current || !('primary' in destination)).map(({ href, icon: Icon, en, zh }) => (
                  <TransitionLink key={href} href={href} onNavigate={() => setMenu(false)} aria-current={sectionOf(pathname, href) ? 'page' : undefined}>
                    <Icon size={18} aria-hidden="true" /><Localized en={en} zh={zh} />
                  </TransitionLink>
                ))}
              </nav>
              <section className="drawer-preferences" aria-labelledby="drawer-preferences-label">
                <h3 id="drawer-preferences-label"><Localized en="Preferences" zh="偏好设置" /></h3>
                <div className="drawer-setting">
                  <Languages size={18} aria-hidden="true" /><span id="drawer-language-label"><Localized en="Language" zh="语言" /></span>
                  <div className="drawer-segments" role="group" aria-labelledby="drawer-language-label">
                    {drawerLanguages.map(({ value, label }) => (
                      <button key={value} type="button" lang={value} aria-pressed={language === value} onClick={() => setLanguage(value)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="drawer-setting">
                  <Monitor size={18} aria-hidden="true" /><span id="drawer-theme-label"><Localized en="Appearance" zh="外观" /></span>
                  <div className="drawer-segments" role="group" aria-labelledby="drawer-theme-label">
                    {themes.map(({ value, en, zh }) => (
                      <button key={value} type="button" aria-pressed={(theme ?? 'system') === value} onClick={() => setTheme(value)}>
                        <Localized en={en} zh={zh} />
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
    <SiteSearch index={index} open={open} onOpenChange={setOpen} trigger={searchReturn} />
  </>;
}

export function Footer() {
  return <footer className="site-footer shell">
    <p><Localized en="Nanjing University · Computer Science" zh="南京大学 · 计算机科学" /></p>
    <div className="footer-links">
      <CopyEmailAction labelEn="Get in touch" labelZh="联系我" className="footer-email-action" />
      <a href="https://github.com/yumizhi" target="_blank" rel="noreferrer" className="anim-icon-host">
        <GitHubIcon size={14} />GitHub <ExternalArrowIcon size={13} />
      </a>
      <span>© {new Date().getFullYear()}</span>
    </div>
  </footer>;
}
