'use client';

import { useRef, useState } from 'react';
import { Download, Eye } from 'lucide-react';
import { resources } from '@/lib/content';
import { asset } from '@/lib/paths';
import { Button } from '@/components/ui/button';
import { PDFViewer } from './pdf-viewer';
import { Localized, useLanguage } from './language';

export function CVActions() {
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const { language } = useLanguage();
  const resource = resources.find(r => r.id === 'cv')!;
  const r =
    language === 'zh'
      ? {
          ...resource,
          title: '蒙一涵 — 个人简历',
          file: '/files/yihan-meng-cv-zh.pdf',
          preview: '/images/cv-page-zh.webp',
          descriptionZh: '教育经历、研究与论文、实习、开源项目及奖励',
        }
      : resource;

  return (
    <>
      <div className="cv-actions">
        <Button
          ref={opener}
          variant="outline"
          size="sm"
          shape="soft"
          className="h-8 px-3 text-[13px]"
          onClick={() => setOpen(true)}
        >
          <Eye size={14} className="size-3.5" aria-hidden="true" />
          <Localized en="View PDF" zh="预览 PDF" />
        </Button>
        <Button asChild size="sm" shape="soft" className="h-8 px-3 text-[13px]">
          <a href={asset(r.file)} download>
            <Download size={14} className="size-3.5" aria-hidden="true" />
            <Localized en="Download PDF" zh="下载 PDF" />
          </a>
        </Button>
      </div>
      <PDFViewer opener={opener} resource={open ? r : null} onClose={() => setOpen(false)} />
    </>
  );
}
