'use client';

import { useState } from 'react';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { site } from '@/lib/content';
import { CopyCheckIcon } from './icons/animated-icons';
import { Localized, useLanguage } from './language';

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

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      toast.success(zh ? `已复制邮箱：${site.email}` : `Copied ${site.email}`, {
        action: {
          label: zh ? '写邮件' : 'Open mail',
          onClick: () => {
            window.location.href = `mailto:${site.email}`;
          },
        },
      });
      window.setTimeout(() => setCopied(false), 1800);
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
      {copied ? <CopyCheckIcon copied size={14} /> : <Mail size={14} strokeWidth={1.65} aria-hidden="true" />}
      <Localized en={copied ? 'Copied' : labelEn} zh={copied ? '已复制' : labelZh} />
    </button>
  );
}
