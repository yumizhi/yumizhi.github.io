'use client';

import { useMemo, useRef, type ReactNode } from 'react';
import { motion, useScroll } from 'motion/react';
import { ArticleReadingLayout } from './article-reading-layout';
import { ArticleSectionNav } from './article-section-nav';

export function ArticleReader({ toc, children }: { toc: { id: string; title: string }[]; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const sections = useMemo(() => toc.map(item => ({ id: item.id, en: item.title, zh: item.title })), [toc]);
  return <ArticleReadingLayout className="text-reader"
    navigation={<ArticleSectionNav sections={sections} label={{ en: 'Article sections', zh: '文章目录' }} />}>
    <motion.div className="reading-progress" aria-hidden="true" style={{ scaleX: scrollYProgress }} />
    <div className="prose" ref={ref}>{children}</div>
  </ArticleReadingLayout>;
}
