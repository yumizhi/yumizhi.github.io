'use client';

import type { MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { site } from '@/lib/content';
import { triggerTactileBurst } from '@/lib/micro-burst';
import { Localized, useLanguage } from './language';
import './icons/icons.css';

export function CopyEmailAction({
  className,
  labelEn = 'Email',
  labelZh = '邮箱',
}: {
  className?: string;
  labelEn?: string;
  labelZh?: string;
}) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function handleCopy(event: MouseEvent<HTMLButtonElement>) {
    const origin = event.currentTarget;
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      triggerTactileBurst(origin);
      toast.success(zh ? `已复制邮箱：${site.email}` : `Copied ${site.email}`, {
        action: {
          label: zh ? '写邮件' : 'Open mail',
          onClick: () => {
            window.location.href = `mailto:${site.email}`;
          },
        },
      });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={className}
      aria-label={zh ? `${copied ? '已复制' : labelZh}：复制邮件地址 ${site.email}` : `${copied ? 'Copied' : labelEn}: copy email address ${site.email}`}
      title={site.email}
    >
      <span
        className="anim-copy-wrap"
        data-copied={copied || undefined}
        style={{ width: 14, height: 14 }}
        aria-hidden="true"
      >
        <span className="anim-copy-glyph" data-copied={copied || undefined}>
          <Mail size={14} strokeWidth={1.65} aria-hidden="true" />
        </span>
        <span className="anim-check-glyph" data-copied={copied || undefined}>
          <svg
            width={14}
            height={14}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path className="anim-check-path" d="M20 6 9.5 17 4.5 12" />
          </svg>
        </span>
      </span>
      <Localized
        en={
          <span className="copy-label-stack">
            <span className="copy-label-sizer" aria-hidden="true">{labelEn}</span>
            <span className="copy-label-sizer" aria-hidden="true">Copied</span>
            <span>{copied ? 'Copied' : labelEn}</span>
          </span>
        }
        zh={
          <span className="copy-label-stack">
            <span className="copy-label-sizer" aria-hidden="true">{labelZh}</span>
            <span className="copy-label-sizer" aria-hidden="true">已复制</span>
            <span>{copied ? '已复制' : labelZh}</span>
          </span>
        }
      />
    </button>
  );
}
