'use client';

import { confirmCopy } from '@/lib/copy-feedback';
import { switchLanguageWithMotion, switchThemeWithMotion } from '@/lib/preference-motion';

import { controlOptics, toolbarExclusions } from './reading-glass';

import { useMaterial } from './liquid-glass/use-material';
import { followResults } from './ui/cupertino/search-size';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useSearchNavigation } from './publication-navigation';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { BookOpen, FolderOpen, Languages, Mail, X, Files, Command as Actions } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/coss/button';
import {
  Command, CommandCollection, CommandDialog, CommandDialogPopup, CommandDialogPrimitive,
  CommandEmpty, CommandFooter, CommandGroup, CommandGroupLabel, CommandInput, CommandItem,
  CommandList, CommandPanel,
} from '@/components/ui/coss/command';
import { Kbd } from '@/components/ui/coss/kbd';
import { BibtexIcon, NotionIcon, PdfIcon } from './icons/academic-icons';
import { DownloadAnimatedIcon, ExternalArrowIcon, ThemeToggleIcon } from './icons/animated-icons';
import { Localized, useLanguage } from './language';
import { papers, site } from '@/lib/content';
import { asset } from '@/lib/paths';
import { matchesSearch, type SearchItem } from '@/lib/search';

const categories = [
  ['Research', '研究'], ['Projects', '项目'], ['Writing', '写作'],
  ['Resources', '资源'], ['CV', '简历'],
] as const;

type PaletteItem = SearchItem & {
  action?: () => void;
  actionKind?: 'email' | 'bibtex' | 'language' | 'theme' | 'cv';
};

type SearchGroup = { value: string; label: string; items: PaletteItem[] };

// A floating search window needs more separation from the paper than an
// inline filter. Keep the same fine edge, even as the result list grows.
const searchOptics = {
  ...controlOptics, shadow: 1.35, shadowSoftness: 3.1, shadowOffset: 1.25,
};

export default function SiteSearch({ index, open, onOpenChange, trigger }: {
  index: SearchItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: RefObject<HTMLButtonElement | null>;
}) {
  const { language, setLanguage } = useLanguage();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const material = useMaterial();
  // Keep a search that opened during chunk loading on its original input.
  const [session,setSession] = useState({open,material});
  if (session.open !== open) setSession({open,material:open ? material : session.material});
  const glass = session.material;
  const searchNavigation = useSearchNavigation();
  const paperDestination = useRef<string | undefined>(undefined);
  useEffect(() => { if (open) paperDestination.current = undefined; }, [open]);
  const en = language === 'en';
  // WebKit exposes these two boundaries as buttons to VoiceOver. Base UI
  // supplies their focus handlers as siblings of the popup.
  const labelFocusBoundaries = useCallback((popup: HTMLDivElement | null) => {
    if (!popup?.parentElement) return;
    // Measure the real invocation site, including the reader More button.
    // A keyboard shortcut can also open search with no visible anchor.
    const source=trigger.current?.getBoundingClientRect();
    if (source && source.width && source.height && popup.classList.contains('glass-command')) {
      const target=popup.getBoundingClientRect();
      const field = popup.querySelector<HTMLElement>('.site-search-field');
      popup.style.setProperty('--search-x', (source.left-target.left-(field?.offsetLeft ?? 0))+'px');
      popup.style.setProperty('--search-y', (source.top-target.top+(source.height-48)/2)+'px');
      popup.style.setProperty('--search-width',source.width+'px');
      const bar = trigger.current?.closest('.header-inner')?.getBoundingClientRect();
      if (bar?.width) popup.style.setProperty('--bar-width', bar.width+'px');
      // Establish the measured geometry before Base UI releases its first
      // frame. Otherwise the browser interpolates from the default origin.
      popup.dataset.measuring = '';
      void popup.offsetWidth;
      delete popup.dataset.measuring;
      glass?.followGlass(popup);
    }
    const viewport = popup.parentElement;
    const label = () => {
      const guards = viewport.querySelectorAll(':scope > [data-base-ui-focus-guard]');
      if (guards.length !== 2) return false;
      guards[0].setAttribute('aria-label', en ? 'Last search control' : '最后一个搜索控件');
      guards[1].setAttribute('aria-label', en ? 'First search control' : '第一个搜索控件');
      return true;
    };
    if (label()) return;
    const observer = new MutationObserver(() => { if (label()) observer.disconnect(); });
    observer.observe(viewport, {childList: true});
    return () => observer.disconnect();
  }, [en,trigger]);
  const dark = resolvedTheme === 'dark';

  const tidePaper = papers.find(p => p.slug === 'tide');
  const sasboPaper = papers.find(p => p.slug === 'sasbo');
  const samPaper = papers.find(p => p.slug === 'sparse-meta-learning');

  async function copyText(text: string, okEn: string, okZh: string) {
    try {
      await navigator.clipboard.writeText(text);
      confirmCopy(trigger.current);
      toast.success(en ? okEn : okZh);
    } catch {
      toast.error(en ? 'Clipboard unavailable.' : '无法访问剪贴板。');
    }
  }

  const quickActions: PaletteItem[] = [
    {
      title: en ? `Copy Email (${site.email})` : `复制邮箱 (${site.email})`,
      kind: 'Quick Actions',
      href: '#action-copy-email',
      keywords: 'email contact mail copy 邮箱 联系 复制',
      actionKind: 'email',
      action: () => { void copyText(site.email, `Copied ${site.email}`, `已复制邮箱：${site.email}`); },
    },
    ...(tidePaper ? [{
      title: en ? 'Copy TIDE (NeurIPS 2026) BibTeX' : '复制 TIDE (NeurIPS 2026) BibTeX',
      kind: 'Quick Actions',
      href: '#action-copy-tide-bib',
      keywords: 'bibtex cite citation neurips watermark 引用 复制',
      actionKind: 'bibtex' as const,
      action: () => { void copyText(tidePaper.bibtex, 'Copied TIDE BibTeX citation', '已复制 TIDE 的 BibTeX 引用'); },
    }] : []),
    ...(sasboPaper ? [{
      title: en ? 'Copy SASBO (PAKDD 2024) BibTeX' : '复制 SASBO (PAKDD 2024) BibTeX',
      kind: 'Quick Actions',
      href: '#action-copy-sasbo-bib',
      keywords: 'bibtex cite citation pakdd sparse adversarial 引用 复制',
      actionKind: 'bibtex' as const,
      action: () => { void copyText(sasboPaper.bibtex, 'Copied SASBO BibTeX citation', '已复制 SASBO 的 BibTeX 引用'); },
    }] : []),
    ...(samPaper ? [{
      title: en ? 'Copy SAM (IJCNN 2024) BibTeX' : '复制 SAM (IJCNN 2024) BibTeX',
      kind: 'Quick Actions',
      href: '#action-copy-sam-bib',
      keywords: 'bibtex cite citation ijcnn sam sparse meta learning adversarial 引用 复制',
      actionKind: 'bibtex' as const,
      action: () => { void copyText(samPaper.bibtex, 'Copied SAM BibTeX citation', '已复制 SAM 的 BibTeX 引用'); },
    }] : []),
    {
      title: en ? 'Switch language to 中文' : '切换语言为 English',
      kind: 'Quick Actions',
      href: '#action-toggle-language',
      keywords: 'language chinese english zh en 语言 切换 中文 英文',
      actionKind: 'language',
      action: () => {
        const next = en ? 'zh' : 'en';
        switchLanguageWithMotion(next, setLanguage, trigger.current);
        toast(next === 'zh' ? '已切换为中文' : 'Switched to English');
      },
    },
    {
      title: en
        ? (dark ? 'Switch to Light Mode' : 'Switch to Dark Mode')
        : (dark ? '切换为浅色主题' : '切换为深色主题'),
      kind: 'Quick Actions',
      href: '#action-toggle-theme',
      keywords: 'theme dark light appearance mode 主题 深色 浅色 暗色 外观',
      actionKind: 'theme',
      action: () => {
        const next = dark ? 'light' : 'dark';
        switchThemeWithMotion(next, setTheme, trigger.current);
        toast(en ? `Switched to ${next} mode` : (next === 'dark' ? '已切换为深色模式' : '已切换为浅色模式'));
      },
    },
    {
      title: en ? 'Download Curriculum Vitae (PDF)' : '下载个人简历 (PDF)',
      kind: 'Quick Actions',
      href: '#action-download-cv',
      keywords: 'cv resume pdf download 简历 下载',
      actionKind: 'cv',
      action: () => {
        const link = document.createElement('a');
        link.href = asset(en ? '/files/yihan-meng-cv.pdf' : '/files/yihan-meng-cv-zh.pdf');
        link.download = '';
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success(en ? 'Downloading CV PDF…' : '正在下载简历 PDF…');
      },
    },
  ];

  const groups: SearchGroup[] = [
    ...categories.map(([kind, zh]) => ({
      value: kind,
      label: en ? kind : zh,
      items: index.filter(item => item.kind === kind),
    })),
    {
      value: 'Quick Actions',
      label: en ? 'Quick Actions' : '快捷操作',
      items: quickActions,
    },
  ];

  function select(item: PaletteItem) {
    onOpenChange(false);
    if (item.action) {
      item.action();
      return;
    }
    if (item.external) window.open(item.href, '_blank', 'noopener,noreferrer');
    else {
      paperDestination.current = item.href.match(/^\/(?:research|projects)\/([\w-]+)\/?$/)?.[1];
      searchNavigation?.(item.href);
      router.push(item.href);
    }
  }

  function renderIcon(item: PaletteItem) {
    if (item.actionKind === 'email') return <Mail size={16} strokeWidth={1.65} aria-hidden="true" />;
    if (item.actionKind === 'bibtex') return <BibtexIcon size={16} />;
    if (item.actionKind === 'language') return <Languages size={16} strokeWidth={1.65} aria-hidden="true" />;
    if (item.actionKind === 'theme') return <ThemeToggleIcon dark={dark} size={16} />;
    if (item.actionKind === 'cv') return <DownloadAnimatedIcon size={16} />;
    if (item.kind === 'Research' || item.kind === 'Resources') return <PdfIcon size={16} />;
    if (item.kind === 'Projects') return <FolderOpen size={16} strokeWidth={1.65} aria-hidden="true" />;
    if (item.kind === 'Writing' && item.external) return <NotionIcon size={16} />;
    return <BookOpen size={16} strokeWidth={1.65} aria-hidden="true" />;
  }

  const layers = glass ? [
    {value:'research', label:groups[0].label, icon:<BookOpen/>, groups:[groups[0]]},
    {value:'projects', label:groups[1].label, icon:<FolderOpen/>, groups:[groups[1]]},
    {value:'library', label:en ? 'Library' : '资源与写作', icon:<Files/>, groups:groups.slice(2,5)},
    {value:'actions', label:groups[5].label, icon:<Actions/>, groups:[groups[5]]},
  ].map(({groups:sections,...layer}) => ({
    ...layer, items:sections.flatMap(section=>section.items.map(item=>({
      value:item.href, label:item.title, keywords:[item.keywords,section.label,item.kind], icon:renderIcon(item),
    }))),
  })) : [];

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandDialogPopup ref={labelFocusBoundaries} className={glass ? "site-command glass-command" : "site-command"}
        initialFocus={glass ? () => document.querySelector<HTMLInputElement>('.glass-command input') ?? true : undefined}
        finalFocus={() => {
        const slug = paperDestination.current;
        if (!slug) return trigger.current;
        return document.querySelector<HTMLElement>(`article[data-work="${slug}"] h1`) ?? false;
      }}>
        <CommandDialogPrimitive.Title className="sr-only">
          {en ? 'Search this site' : '站内搜索'}
        </CommandDialogPrimitive.Title>
        <CommandDialogPrimitive.Description className="sr-only">
          {en ? 'Find research, projects, writing, resources, and quick actions.' : '搜索研究、项目、文章、文档与快捷操作。'}
        </CommandDialogPrimitive.Description>
        {glass ? <>
          <glass.GlassSearch layers={layers} layersAfter={520} tint={.71} blur={7} optics={searchOptics}
            className="site-search-field" label={en ? 'Search query' : '搜索关键词'}
            placeholder={en ? 'Search this site…' : '搜索本站…'}
            empty={en ? 'No results. Try TIDE, BibTeX, email, or CV.' : '暂无结果。试试 TIDE、BibTeX、邮箱或简历。'}
            onAction={result => {
              const item = groups.flatMap(group=>group.items).find(item=>item.href===result.value);
              if (item) select(item);
            }}/>
          <CommandDialogPrimitive.Close data-glass-host="" className="glass-search-dismiss" aria-label={en ? 'Close search' : '关闭搜索'}>
            <glass.GlassLayer surface="hybrid" except={toolbarExclusions} />
            <X size={19} aria-hidden="true"/>
          </CommandDialogPrimitive.Close>
        </> : <Command items={groups} itemToStringValue={(item: PaletteItem) => item.title}
          filter={(item: PaletteItem, query) => matchesSearch(item.title, item.keywords, query)}>
          <CommandInput
            aria-label={en ? 'Search query' : '搜索关键词'}
            placeholder={en ? 'Search this site…' : '搜索本站…'}
          />
          <CommandDialogPrimitive.Close render={
            <Button variant="ghost" size="icon-sm" className="site-command-close"
              aria-label={en ? 'Close search' : '关闭搜索'} />
          }>
            <X aria-hidden="true" />
          </CommandDialogPrimitive.Close>
          <CommandPanel ref={followResults} className="site-command-results">
            <CommandEmpty>
              <Localized en="No results. Try TIDE, BibTeX, email, or CV." zh="暂无结果。试试 TIDE、BibTeX、邮箱或简历。" />
            </CommandEmpty>
            <CommandList>
              {(group: SearchGroup) => (
                <CommandGroup key={group.value} items={group.items}>
                  <CommandGroupLabel>{group.label}</CommandGroupLabel>
                  <CommandCollection>
                    {(item: PaletteItem) => (
                      <CommandItem key={item.href} value={item} onClick={() => select(item)} className="anim-icon-host">
                        {renderIcon(item)}
                        <span className="flex-1 truncate">{item.title}</span>
                        {item.external && <ExternalArrowIcon size={14} />}
                      </CommandItem>
                    )}
                  </CommandCollection>
                </CommandGroup>
              )}
            </CommandList>
          </CommandPanel>
          <CommandFooter className="site-command-footer">
            <span><Kbd>↑</Kbd> <Kbd>↓</Kbd> <Localized en="Navigate" zh="选择" /></span>
            <span><Kbd>↵</Kbd> <Localized en="Run / Open" zh="打开 / 执行" /></span>
            <span><Kbd>Esc</Kbd> <Localized en="Close" zh="关闭" /></span>
          </CommandFooter>
        </Command>}
      </CommandDialogPopup>
    </CommandDialog>
  );
}
