'use client';

import { useMaterial, useMaterialMenu } from './liquid-glass/use-material';
import { toolbarExclusions } from './reading-glass';
import { RailGlass, useChromeSpring, useScrollChrome } from './scroll-chrome';
import { MenuPopup } from './ui/coss/menu';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLinkStatus } from 'next/link';
import { useTheme } from 'next-themes';
import SiteSearch from './site-search';
import { Check, Ellipsis, Languages, Monitor, Moon, Sun, X } from 'lucide-react';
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
import { switchLanguageWithMotion, switchThemeWithMotion } from '@/lib/preference-motion';
import { papers, projects, resources } from '@/lib/content';
import { getWritingEntries } from '@/lib/posts';
import type { SearchItem } from '@/lib/search';


const drawerLanguages = [{ value: 'en', label: 'English' }, { value: 'zh', label: '中文' }] as const;
const themes = [
  { value: 'system', en: 'System', zh: '跟随系统', icon: Monitor },
  { value: 'light', en: 'Light', zh: '浅色', icon: Sun },
  { value: 'dark', en: 'Dark', zh: '深色', icon: Moon },
] as const;
const destinations: ReadonlyArray<{
  href: string;
  en: string;
  zh: string;
  icon: typeof NavHomeIcon;
  primary?: boolean;
  count?: number;
}> = [
  { href: '/', en: 'Home', zh: '首页', icon: NavHomeIcon, primary: true },
  { href: '/research/', en: 'Research', zh: '研究', icon: NavResearchIcon, primary: true, count: papers.length },
  { href: '/projects/', en: 'Projects', zh: '项目', icon: NavProjectsIcon, primary: true, count: projects.length },
  { href: '/writing/', en: 'Writing', zh: '写作', icon: NavWritingIcon, count: getWritingEntries().length },
  { href: '/resources/', en: 'Resources', zh: '资源', icon: NavResourcesIcon, count: resources.length },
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
  // Mount the optical anchor for the whole opening and return, including Escape.
  // An invisible, permanently mounted anchor still samples every page scroll.
  const [present, setPresent] = useState(false);
  const glass = useMaterialMenu('grow');
  const current = themes.find(option => option.value === theme) ?? themes[0];
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <DropdownMenu.Root onOpenChange={open => { if (open) setPresent(true); }}
      onOpenChangeComplete={open => { if (!open) setPresent(false); }}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenu.Trigger data-glass-host={glass.host} render={<Button ref={trigger} variant="ghost" size="icon" className="header-preference appearance-trigger"
              aria-labelledby="header-appearance-label" />}>
              {present && glass.anchor}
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
      <MenuPopup surface={glass.surface} sideOffset={6} align="center" className="appearance-menu"
          aria-labelledby="header-appearance-label">
          <DropdownMenu.RadioGroup value={theme} onValueChange={value => {
            if (value === theme) return;
            switchThemeWithMotion(value, setTheme, trigger.current);
            animateThemeChoice(trigger.current);
          }}>
            {themes.map(({ value, en, zh, icon: Icon }, i) => (
              <DropdownMenu.RadioItem style={{'--glass-i': i} as React.CSSProperties} closeOnClick data-glass-item="" value={value} key={value} className="appearance-option">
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
  const { mode, floating } = useScrollChrome();
  // Horizontal links share a travelling lens. The vertical rail keeps its
  // separate departure and arrival for jumps across unrelated destinations.
  const [horizontal, setHorizontal] = useState(false);
  useEffect(() => {
    const query = matchMedia('(width < 73rem), (height < 30rem)');
    const update = () => setHorizontal(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const active = destinations.find(item => sectionOf(pathname, item.href))?.href ?? null;
  const lens = horizontal && kit ? <kit.GlassTabBar value={menu ? 'more' : active} floating={floating}/> : null;
  const { theme, setTheme } = useTheme();
  const searchTrigger = useRef<HTMLButtonElement>(null);
  const searchReturn = useRef<HTMLButtonElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const drawerReturn = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const langSettingRef = useRef<HTMLDivElement>(null);
  const themeSettingRef = useRef<HTMLDivElement>(null);

  useChromeSpring(headerRef, mode === 'compact', {
    active: horizontal,
    prop: '--chrome-p',
    primarySelector: '.site-rail [data-segment-items][data-glass-host]',
    secondarySelector: '.header-actions[data-glass-host]',
  });

  const placeDrawer = useCallback((panel: HTMLDivElement | null) => {
    const source = (drawerReturn.current ?? menuTrigger.current)?.getBoundingClientRect();
    if (!panel || !source) return;
    // Offset geometry is unaffected by the reveal, even on a compact toolbar.
    panel.style.setProperty('--origin-x', (source.right - panel.offsetLeft - panel.offsetWidth) + 'px');
    panel.style.setProperty('--origin-y', (source.top - panel.offsetTop) + 'px');
    panel.style.setProperty('--origin-width', source.width + 'px');
    panel.style.setProperty('--origin-height', source.height + 'px');
    kit?.followGlass(panel);
  }, [kit]);
  const openingSearchFromDrawer = useRef(false);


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
  }, [pathname]);

  return <Sheet open={menu} onOpenChange={setMenu}>
    <header ref={headerRef} className="site-header" data-chrome={mode} data-spring-chrome="" data-floating={floating || undefined}>
      <span className="sr-only" id="main-navigation-label"><Localized en="Main navigation" zh="主导航" /></span>
      <div className="header-inner">
        <TransitionLink transitionTypes={['browse']} href="/" className="rail-identity">
          <Localized en="Yihan Meng" zh="蒙一涵" />
        </TransitionLink>
        <SegmentedControl render={<nav aria-labelledby="main-navigation-label"/>} className="site-rail" lens={lens} data-glass-selection={lens ? undefined : ""}>
          {horizontal && !lens && <RailGlass floating={floating} />}
          {destinations.map(({ href, icon: Icon, en, zh, primary, count }, position) => (
            <Fragment key={href}>
              {position === 3 && (
                <span className="rail-section-label" aria-hidden="true">
                  <Localized en="Archive" zh="归档" />
                </span>
              )}
              <TransitionLink
                className="destination" transitionTypes={['browse']}
                href={href}
                aria-labelledby={`destination-${position}`}
                aria-current={active === href ? 'page' : undefined}
                data-selected={active === href || undefined}
                data-primary={primary || undefined}
                data-count={count}
              >
                {lens && active === href && <span aria-hidden="true" data-glass-highlight=""/>}
                <Icon size={17} aria-hidden="true" />
                <span className="destination-label" id={`destination-${position}`}><Localized en={en} zh={zh} /></span>
                <NavigationFeedback />
              </TransitionLink>
            </Fragment>
          ))}
          <SheetTrigger asChild>
            <button type="button" ref={menuTrigger} className="mobile-menu" aria-labelledby="header-more-label"
              data-current={destinations.some(d => !d.primary && sectionOf(pathname, d.href)) || undefined}
              onClick={() => { drawerReturn.current = null; }}>
              <Ellipsis size={19} aria-hidden="true" />
              <span className="destination-label"><Localized en="More" zh="更多" /></span>
              <span id="header-more-label" className="sr-only">
                <Localized en="More navigation options" zh="更多导航选项" />
              </span>
            </button>
          </SheetTrigger>
        </SegmentedControl>
        <div className="header-actions" data-glass-host={horizontal && kit ? '' : undefined}>
          {horizontal && (kit
            ? <kit.GlassLayer surface="hybrid" floating slack={{ x: 72, y: 36 }} except={toolbarExclusions} />
            : <RailGlass floating={floating} />)}
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="language-switch header-preference" onClick={event => switchLanguageWithMotion(language === 'en' ? 'zh' : 'en', setLanguage, event.currentTarget)}
                aria-labelledby="header-language-label">
                <Languages size={14} className="language-switch-icon" aria-hidden="true" />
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
                <span className="sr-only" id="header-search-label"><Localized en="Search site" zh="搜索站内内容" /></span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8} className="nav-tooltip">
              <Localized en="Search site" zh="站内搜索" />
              <Kbd className="nav-tooltip-kbd">Ctrl / ⌘ K</Kbd>
            </TooltipContent>
          </Tooltip>
          <AppearanceMenu theme={theme ?? 'system'} setTheme={setTheme} />
        </div>
      </div>
    </header>
    <SheetContent ref={placeDrawer} data-glass-host={kit ? "" : undefined} className="site-drawer" showCloseButton={false} aria-describedby={undefined}
      onCloseAutoFocus={event => {
        if (openingSearchFromDrawer.current) {
          event.preventDefault();
          openingSearchFromDrawer.current = false;
          setOpen(true);
        } else {
          const source = drawerReturn.current ?? menuTrigger.current;
          if (source?.isConnected) {
            event.preventDefault();
            source.focus({ preventScroll: true });
          }
        }
      }}>
      {kit && <kit.GlassLayer surface="frosted" except={toolbarExclusions} swell={false} pull={false}/>}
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
          {destinations.filter(item => drawerReturn.current || !item.primary).map(({ href, icon: Icon, en, zh }) => (
            <TransitionLink key={href} transitionTypes={['browse']} href={href} onNavigate={() => setMenu(false)} aria-current={sectionOf(pathname, href) ? 'page' : undefined}>
              <Icon size={18} aria-hidden="true" /><Localized en={en} zh={zh} />
            </TransitionLink>
          ))}
        </nav>
        <section className="drawer-preferences" aria-labelledby="drawer-preferences-label">
          <h3 className="sr-only" id="drawer-preferences-label"><Localized en="Preferences" zh="偏好设置" /></h3>
          <div ref={langSettingRef} className="drawer-setting">
            <Languages size={18} aria-hidden="true" /><span id="drawer-language-label"><Localized en="Language" zh="语言" /></span>
            {kit ? <kit.GlassTabs aria-label={language === 'zh' ? '语言' : 'Language'}
              className="preference-tabs" value={language}
              onValueChange={next => switchLanguageWithMotion(next, setLanguage, langSettingRef.current?.querySelector('.preference-tabs'))}
              options={drawerLanguages.map(({value,label})=>({value,label:<span lang={value}>{label}</span>}))}/>
              : <div className="drawer-segments" role="group" aria-labelledby="drawer-language-label">
                {drawerLanguages.map(({value,label})=><button key={value} type="button" lang={value}
                  aria-pressed={language===value} onClick={event => switchLanguageWithMotion(value, setLanguage, event.currentTarget)}>{label}</button>)}
              </div>}
          </div>
          <div ref={themeSettingRef} className="drawer-setting">
            <Monitor size={18} aria-hidden="true" /><span id="drawer-theme-label"><Localized en="Appearance" zh="外观" /></span>
            {kit ? <kit.GlassTabs aria-label={language === 'zh' ? '外观' : 'Appearance'}
              className="preference-tabs" value={theme ?? 'system'}
              onValueChange={next => switchThemeWithMotion(next, setTheme, themeSettingRef.current?.querySelector('.preference-tabs'))}
              options={themes.map(({value,en,zh})=>({value,label:language === 'zh' ? zh : en}))}/>
              : <div className="drawer-segments" role="group" aria-labelledby="drawer-theme-label">
                {themes.map(({value,en,zh})=><button key={value} type="button"
                  aria-pressed={(theme ?? 'system')===value} onClick={event => switchThemeWithMotion(value, setTheme, event.currentTarget)}>
                  <Localized en={en} zh={zh}/>
                </button>)}
              </div>}
          </div>
        </section>
      </div>
    </SheetContent>
    <SiteSearch index={index} open={open} onOpenChange={setOpen} trigger={searchReturn} />
  </Sheet>;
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
