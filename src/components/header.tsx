'use client';

import { FloatingMaterial, useMaterial, useMaterialMenu } from './liquid-glass/use-material';
import { MenuPopup } from './ui/coss/menu';
import { BarLens } from './ui/cupertino/bar-lens';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLinkStatus } from 'next/link';
import { useTheme } from 'next-themes';
import SiteSearch from './site-search';
import { Check, Languages, Menu, Monitor, Moon, Sun, X } from 'lucide-react';
import { Menu as DropdownMenu } from '@base-ui/react/menu';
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

function NavigationFeedback() {
  const { pending } = useLinkStatus();
  const [delay, setDelay] = useState<'waiting' | 'long' | null>(null);

  useEffect(() => {
    if (!pending) {
      setDelay(null);
      return;
    }
    const show = window.setTimeout(() => setDelay('waiting'), 350);
    const extend = window.setTimeout(() => setDelay('long'), 4500);
    return () => { window.clearTimeout(show); window.clearTimeout(extend); };
  }, [pending]);

  return <span className="navigation-feedback" role="status">
    {pending && delay === 'waiting' && <Localized en="Opening…" zh="正在打开…" />}
    {pending && delay === 'long' && <Localized en="Still opening. Choose another page to cancel." zh="仍在打开。选择其他页面可取消。" />}
  </span>;
}

function animateThemeChoice(control: HTMLElement | null) {
  if (!control || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  control.getAnimations().find(animation => animation.id === 'theme-choice')?.cancel();
  const animation = control.animate([
    { backgroundColor: 'color-mix(in srgb, var(--foreground) 16%, transparent)' },
    { offset: 1 },
  ], { duration: 120, easing: 'ease-out' });
  animation.id = 'theme-choice';
}

function AppearanceMenu({ theme, setTheme }: { theme: string; setTheme: (value: string) => void }) {
  const glass = useMaterialMenu('morph');
  const current = themes.find(option => option.value === theme) ?? themes[0];
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <DropdownMenu.Root>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenu.Trigger data-glass-host={glass.host} render={<Button ref={trigger} variant="ghost" size="icon" className="header-preference appearance-trigger"
              aria-labelledby="header-appearance-label" />}>
              {glass.anchor}
              {themes.map(({ value, icon: Icon }) => <Icon key={value} data-theme-option={value} size={18} aria-hidden="true" />)}
              <span className="sr-only" id="header-appearance-label">
                {themes.map(({ value, en, zh }) => (
                  <span key={value} data-theme-option={value}><Localized en={`Appearance: ${en}`} zh={`外观：${zh}`} /></span>
                ))}
              </span>
          </DropdownMenu.Trigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={8} className="nav-tooltip">
          <Localized en={`Appearance: ${current.en}`} zh={`外观：${current.zh}`} />
        </TooltipContent>
      </Tooltip>
      <MenuPopup surface={glass.surface} sideOffset={glass.host !== undefined ? -44 : 8} align="center" className="appearance-menu"
          aria-labelledby="header-appearance-label">
          <DropdownMenu.RadioGroup value={theme} onValueChange={value => {
            if (value === theme) return;
            setTheme(value);
            animateThemeChoice(trigger.current);
          }}>
            {themes.map(({ value, en, zh, icon: Icon }) => (
              <DropdownMenu.RadioItem closeOnClick data-glass-item="" value={value} key={value} className="appearance-option">
                <Icon size={16} aria-hidden="true" />
                <Localized en={en} zh={zh} />
                <DropdownMenu.RadioItemIndicator className="appearance-check">
                  <Check size={15} aria-hidden="true" />
                </DropdownMenu.RadioItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </MenuPopup>
    </DropdownMenu.Root>
  );
}

export function Header({ index }: { index: SearchItem[] }) {
  const { language, setLanguage } = useLanguage();
  const kit = useMaterial();
  const pathname = usePathname();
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
    setMenu(false);
    setOpen(false);
    setNavHidden(false);

    const ordinaryMobile = window.matchMedia('(max-width: 42rem)');
    const readScroll = () => Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - innerHeight));
    let reference = readScroll();
    let hidden = false;
    const reveal = () => {
      hidden = false;
      reference = readScroll();
      setNavHidden(false);
    };
    const update = () => {
      const top = readScroll();
      if (!ordinaryMobile.matches || !header.current?.offsetHeight || header.current.querySelector(':focus-visible') || top === 0) {
        reveal();
        return;
      }
      reference = hidden ? Math.max(top, reference) : Math.min(top, reference);
      if (hidden ? reference - top >= 10 : top - reference >= 28) {
        hidden = !hidden;
        reference = top;
        setNavHidden(hidden);
      }
    };
    const siteHeader = header.current;
    const revealOnKeyboardFocus = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) reveal();
    };
    siteHeader?.addEventListener('focusin', revealOnKeyboardFocus);
    ordinaryMobile.addEventListener('change', reveal);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      siteHeader?.removeEventListener('focusin', revealOnKeyboardFocus);
      ordinaryMobile.removeEventListener('change', reveal);
      window.removeEventListener('scroll', update);
    };
  }, [pathname]);

  return <>
    <header ref={header} className="site-header" data-nav-hidden={navHidden && !open && !menu || undefined}>
      <span className="sr-only" id="main-navigation-label"><Localized en="Main navigation" zh="主导航" /></span>
      <div className="header-inner">
        <BarLens target=".site-rail" />
        <SegmentedControl material={<FloatingMaterial query="(width < 73rem) or (height < 30rem)" />} render={<nav aria-labelledby="main-navigation-label" data-glass-selection="" />} className="site-rail reader-glass">
          {destinations.map(({ href, icon: Icon, en, zh, ...destination }, position) => (
            <TransitionLink
              key={href}
              className="destination"
              href={href}
              aria-labelledby={`destination-${position}`}
              aria-current={sectionOf(pathname, href) ? 'page' : undefined}
              data-selected={sectionOf(pathname, href) || undefined}
              data-primary={'primary' in destination || undefined}
            >
              <Icon size={17} aria-hidden="true" />
              <span className="destination-label" id={`destination-${position}`}><Localized en={en} zh={zh} /></span>
              <NavigationFeedback />
            </TransitionLink>
          ))}
        </SegmentedControl>
        <div className="header-actions">
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="language-switch header-preference" onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
                aria-labelledby="header-language-label">
                {kit && <span className="language-material" data-glass-host="" aria-hidden="true"><kit.GlassLayer/></span>}
                {kit ? <kit.GlassSwap>{language === 'en' ? '中文' : 'EN'}</kit.GlassSwap> : <Localized en="中文" zh="EN" />}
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
                id="site-search-trigger" data-glass-host={kit ? "" : undefined}
                ref={searchTrigger}
                variant="ghost"
                size="icon"
                className="anim-icon-host"
                aria-labelledby="header-search-label"
                onClick={() => { searchReturn.current = searchTrigger.current; setOpen(true); }}
              >
                {kit && <kit.GlassLayer tint={.34} />}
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
              <Button variant="ghost" size="icon" data-glass-host={kit ? "" : undefined} className="mobile-menu" aria-labelledby="header-more-label" onClick={() => { drawerReturn.current = null; }}>
                {kit && <kit.GlassLayer />}
                <Menu size={18} aria-hidden="true" />
                <Localized en="More" zh="更多" />
                <span id="header-more-label" className="sr-only">
                  <Localized en="More navigation options" zh="更多导航选项" />
                </span>
              </Button>
            </SheetTrigger>
            <SheetContent data-glass-host={kit ? "" : undefined} className="site-drawer" showCloseButton={false} aria-describedby={undefined}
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
              {kit && <kit.GlassLayer tint={.72} blur={14} optics={kit.panelOptics} swell={false} pull={false}/>}
              <div className="drawer-scroll">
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
                    <div className="drawer-segments" role="group" aria-labelledby="drawer-language-label" data-glass-host={kit ? "" : undefined}>
                      {kit && <kit.GlassLens value={language} />}
                      {drawerLanguages.map(({ value, label }) => (
                        <button key={value} type="button" lang={value} aria-pressed={language === value} onClick={() => setLanguage(value)}>
                          {kit && language === value && <span aria-hidden="true" data-glass-highlight="" />}
                          <span className="drawer-choice">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="drawer-setting">
                    <Monitor size={18} aria-hidden="true" /><span id="drawer-theme-label"><Localized en="Appearance" zh="外观" /></span>
                    <div className="drawer-segments" role="group" aria-labelledby="drawer-theme-label" data-glass-host={kit ? "" : undefined}>
                      {kit && <kit.GlassLens value={(theme ?? 'system')} />}
                      {themes.map(({ value, en, zh }) => (
                        <button key={value} type="button" aria-pressed={(theme ?? 'system') === value} onClick={event => {
                          if ((theme ?? 'system') === value) return;
                          setTheme(value);
                          animateThemeChoice(event.currentTarget);
                        }}>
                          {kit && (theme ?? 'system') === value && <span aria-hidden="true" data-glass-highlight="" />}
                          <span className="drawer-choice"><Localized en={en} zh={zh} /></span>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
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
