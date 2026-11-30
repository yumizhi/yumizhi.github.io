'use client';

import { useState, type ReactNode } from 'react';
import { FileText, LayoutList } from 'lucide-react';
import { CVActions } from './cv-actions';
import { FilterTabs } from './filter-tabs';
import { Localized, useLanguage } from './language';

const cvAnchors = [
  { id: 'cv-education', en: 'Education', zh: '教育' },
  { id: 'cv-honors', en: 'Honors', zh: '荣誉' },
  { id: 'cv-research', en: 'Research', zh: '研究' },
  { id: 'cv-industry', en: 'Industry', zh: '实习' },
  { id: 'cv-engineering', en: 'Engineering', zh: '工程' },
];

export function CVWorkspace({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const [mode, setMode] = useState<'web' | 'sheet'>('web');

  return (
    <div className="shell cv-page" data-cv-mode={mode}>
      <div className="cv-page-toolbar">
        <div className="cv-toolbar-left">
          <div className="cv-toolbar-meta">
            <span className="cv-toolbar-title">
              <Localized en="Curriculum Vitae" zh="个人简历" />
            </span>
            <span className="cv-updated-pill">
              <Localized en="Updated Nov 2026" zh="更新于 2026.11" />
            </span>
          </div>
          <nav className="cv-anchor-nav" aria-label={language === 'zh' ? '简历章节导航' : 'CV sections'}>
            {cvAnchors.map(anchor => (
              <a key={anchor.id} href={`#${anchor.id}`}>
                <Localized en={anchor.en} zh={anchor.zh} />
              </a>
            ))}
          </nav>
        </div>
        <div className="cv-toolbar-right">
          <FilterTabs
            value={mode}
            onChange={next => setMode(next as 'web' | 'sheet')}
            label={language === 'zh' ? '简历视图模式' : 'CV view mode'}
            className="cv-mode-tabs"
            options={[
              {
                value: 'web',
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <LayoutList size={13} aria-hidden="true" />
                    <Localized en="Interactive Web" zh="交互阅读" />
                  </span>
                ),
              },
              {
                value: 'sheet',
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <FileText size={13} aria-hidden="true" />
                    <Localized en="Print Sheet" zh="打印预览" />
                  </span>
                ),
              },
            ]}
          />
          <CVActions />
        </div>
      </div>
      {children}
    </div>
  );
}
