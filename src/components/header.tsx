'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import dynamic from 'next/dynamic';
import { Languages, Menu, Monitor, X } from 'lucide-react';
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
import { ExternalArrowIcon, SearchAnimatedIcon, ThemeToggleIcon } from './icons/animated-icons';
import { CopyEmailAction } from './copy-email';
import { TransitionLink } from './providers';
import { Localized, useLanguage } from './language';
import type { SearchItem } from '@/lib/search';

const SiteSearch = dynamic(() => import('./site-search'));
const drawerLanguages = [{ value: 'en', label: 'English' }, { value: 'zh', label: '中文' }] as const;
const drawerThemes = [
  { value: 'system', en: 'System', zh: '跟随系统' },
  { value: 'light', en: 'Light', zh: '浅色' },
  { value: 'dark', en: 'Dark', zh: '深色' },
] as const;
const destinations = [
  { href: '/', en: 'Home', zh: '首页', icon: NavHomeIcon },
  { href: '/research/', en: 'Research', zh: '研究', icon: NavResearchIcon },
  { href: '/projects/', en: 'Projects', zh: '项目', icon: NavProjectsIcon },
  { href: '/writing/', en: 'Writing', zh: '写作', icon: NavWritingIcon },
  { href: '/resources/', en: 'Resources', zh: '资源', icon: NavResourcesIcon },
  { href: '/cv/', en: 'CV', zh: '简历', icon: NavCvIcon },
];

function sectionOf(path: string, href: string) {
  return href === '/' ? path === '/' : path === href.slice(0, -1) || path.startsWith(href);
}

export function Header({ index }: { index: SearchItem[] }) {
  const { language, setLanguage } = useLanguage();
  const pathname = usePathname();
  const [pending, setPending] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [menu, setMenu] = useState(false);
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const dark = mounted && resolvedTheme === 'dark';

  useEffect(() => {
    setMounted(true);
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        setMenu(false);
        setHasSearched(true);
        setOpen(previous => !previous);
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  useEffect(() => {
    setPending(null);
    setMenu(false);
    setOpen(false);
  }, [pathname]);

  const toggleLanguage = () => {
    const next = language === 'en' ? 'zh' : 'en';
    setLanguage(next);
  };
  const toggleTheme = () => setTheme(dark ? 'light' : 'dark');
  const languageLabel = language === 'en' ? '中文 (Switch to Chinese)' : 'EN (Switch to English)';
  const themeLabel = language === 'zh' ? (dark ? '切换浅色主题' : '切换深色主题') : (dark ? 'Switch to light theme' : 'Switch to dark theme');
  const themeTip = language === 'zh' ? (dark ? '切换浅色主题' : '切换深色主题') : (dark ? 'Light theme' : 'Dark theme');

  return <>
    <header className="site-header">
      <div className="header-inner">
        <SegmentedControl render={<nav aria-label={language === 'zh' ? '主导航' : 'Main navigation'} data-glass-selection="" />} className="site-rail reader-glass">
          {destinations.map(({ href, icon: Icon, ...name }) => (
            <Tooltip key={href}>
              <TooltipTrigger asChild>
                <TransitionLink
                  className="destination"
                  href={href}
                  onNavigate={() => setPending(href)}
                  aria-label={name[language]}
                  aria-current={sectionOf(pathname, href) ? 'page' : undefined}
                  data-selected={sectionOf(pending ?? pathname, href) || undefined}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{name[language]}</span>
                </TransitionLink>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10} className="nav-tooltip nav-rail-tooltip">
                {name[language]}
              </TooltipContent>
            </Tooltip>
          ))}
        </SegmentedControl>
        <div className="header-actions reader-glass">
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="language-switch header-preference" onClick={toggleLanguage} aria-label={languageLabel}>
                {language === 'en' ? '中文' : 'EN'}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8} className="nav-tooltip">
              {language === 'en' ? 'Switch to 中文' : 'Switch to English'}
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
                aria-label={language === 'en' ? 'Search site' : '站内搜索'}
                onClick={() => { setHasSearched(true); setOpen(true); }}
              >
                <SearchAnimatedIcon size={18} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8} className="nav-tooltip">
              <span>{language === 'en' ? 'Search' : '站内搜索'}</span>
              <Kbd className="nav-tooltip-kbd">⌘K</Kbd>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="header-preference anim-icon-host"
                onClick={toggleTheme}
                aria-label={themeLabel}
              >
                <ThemeToggleIcon dark={dark} size={18} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8} className="nav-tooltip">
              {themeTip}
            </TooltipContent>
          </Tooltip>
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="mobile-menu" aria-label={language === 'en' ? 'Open navigation' : '打开导航'}>
                <Menu size={20} strokeWidth={1.7} />
              </Button>
            </SheetTrigger>
            <SheetContent className="site-drawer" showCloseButton={false} aria-describedby={undefined}>
              <div className="mobile-nav-heading">
                <SheetTitle><Localized en="Explore" zh="浏览" /></SheetTitle>
                <SheetClose className="drawer-close" aria-label={language === 'zh' ? '关闭' : 'Close'}><X size={18} /></SheetClose>
              </div>
              <nav className="sheet-nav" aria-label={language === 'zh' ? '移动导航' : 'Mobile navigation'}>
                {destinations.map(({ href, icon: Icon, ...name }) => (
                  <TransitionLink key={href} href={href} onClick={() => setMenu(false)} aria-current={sectionOf(pathname, href) ? 'page' : undefined}>
                    <Icon size={18} aria-hidden="true" />{name[language]}
                  </TransitionLink>
                ))}
              </nav>
              <div className="drawer-preferences">
                <div className="drawer-setting">
                  <Languages size={18} aria-hidden="true" /><span><Localized en="Language" zh="语言" /></span>
                  <div className="drawer-segments" role="group" aria-label={language === 'zh' ? '语言' : 'Language'}>
                    {drawerLanguages.map(({ value, label }) => (
                      <button key={value} type="button" lang={value} aria-pressed={language === value} onClick={() => setLanguage(value)}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="drawer-setting">
                  <Monitor size={18} aria-hidden="true" /><span><Localized en="Appearance" zh="外观" /></span>
                  <div className="drawer-segments" role="group" aria-label={language === 'zh' ? '外观' : 'Appearance'}>
                    {drawerThemes.map(({ value, ...label }) => (
                      <button key={value} type="button" aria-pressed={(mounted ? theme ?? 'system' : 'system') === value} onClick={() => setTheme(value)}>
                        {label[language]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
    {hasSearched && <SiteSearch index={index} open={open} onOpenChange={setOpen} trigger={searchTrigger} />}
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
