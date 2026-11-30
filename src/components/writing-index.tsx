'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FilterTabs } from './filter-tabs';
import { NotionIcon } from './icons/academic-icons';
import { ExternalArrowIcon } from './icons/animated-icons';
import { TransitionLink } from './providers';
import { Localized } from './language';
import { motionTokens } from '@/lib/motion';
import type { WritingEntry } from '@/lib/posts';
import './writing-garden.css';

const categoryNames: Record<string, string> = { All: '全部', 'Research notes': '研究笔记' };

const shelfTopics = [
  {
    statusEn: 'Drafting',
    statusZh: '整理中',
    titleEn: 'Trajectory Geometry in Flow Matching & Diffusion Watermarking',
    titleZh: '流匹配与扩散水印中的轨迹几何直觉',
    descEn: 'Comparing intermediate latent edits, ODE inversion stability, and subspace interference across samplers.',
    descZh: '对比不同采样器下的中间潜变量写入、ODE 反演稳定性与子空间冲突问题。',
  },
  {
    statusEn: 'Reading log',
    statusZh: '精读线索',
    titleEn: 'Unbiased Gradient Estimators for Discrete Sparsity Masks',
    titleZh: '离散稀疏掩码的无偏梯度估计器笔记',
    descEn: 'Notes contrasting ARM, REINFORCE leave-one-out, and Gumbel-Softmax under tight ℓ₀ budgets.',
    descZh: '梳理 ARM、RLOO 与 Gumbel-Softmax 在极低 ℓ₀ 预算下的方差与收敛行为。',
  },
  {
    statusEn: 'Tooling note',
    statusZh: '工程随笔',
    titleEn: 'Resumable Local Workflows',
    titleZh: '可恢复的本地工作流',
    descEn: 'Resumable checkpoints, bounded tool calls, and reproducible reports in a local workspace.',
    descZh: '本地工作台的可恢复检查点、受限工具调用与可追溯报告。',
  },
];

export function WritingIndex({ posts }: { posts: WritingEntry[] }) {
  const [category, setCategory] = useState('All');
  const categories = [...new Set(posts.map(p => p.category))];
  const filtered = posts.filter(p => category === 'All' || p.category === category);
  const [featured, ...rest] = filtered;

  return (
    <>
      {categories.length > 1 && (
        <FilterTabs
          value={category}
          onChange={setCategory}
          label="Writing categories"
          className="writing-filters"
          options={['All', ...categories].map(c => ({
            value: c,
            label: <Localized en={c} zh={categoryNames[c] ?? c} />,
          }))}
        />
      )}

      {featured && (
        <article className="writing-featured">
          <div className="writing-featured-copy">
            <div className="writing-badges">
              <span className="writing-badge writing-badge--accent">
                <Localized en={featured.category} zh={categoryNames[featured.category] ?? featured.category} />
              </span>
              <span className="writing-badge">
                {featured.external && <NotionIcon size={12} />}
                <span>{featured.external ? 'Notion' : (featured.date ?? 'Note')}</span>
              </span>
              <span className="writing-badge">{featured.language === 'zh' ? '中文' : 'English'}</span>
            </div>
            <div lang={featured.language}>
              <h2>
                <TransitionLink
                  href={featured.href}
                  target={featured.external ? '_blank' : undefined}
                  rel={featured.external ? 'noreferrer' : undefined}
                >
                  {featured.title}
                </TransitionLink>
              </h2>
              <p>{featured.description}</p>
            </div>
            <div className="writing-topic-tags">
              <span>Diffusion</span>
              <span>Math</span>
              <span>Code</span>
            </div>
            <TransitionLink
              href={featured.href}
              target={featured.external ? '_blank' : undefined}
              rel={featured.external ? 'noreferrer' : undefined}
              className="writing-read-cta anim-icon-host"
            >
              <Localized en="Read on Notion" zh="前往 Notion 阅读" />
              <ExternalArrowIcon size={15} />
            </TransitionLink>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <motion.div layout className="writing-index">
          <AnimatePresence initial={false} mode="popLayout">
            {rest.map(p => (
              <motion.article
                layout
                key={p.slug}
                className="writing-row"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 0, transition: { duration: 0.16 } }}
                transition={{ duration: motionTokens.feedback }}
              >
                <div>
                  {p.date ? (
                    <small><time dateTime={p.date}>{p.date}</time></small>
                  ) : (
                    <small className="inline-flex items-center gap-1.5"><NotionIcon size={13} />Notion</small>
                  )}
                  <span className="post-category">
                    <Localized en={p.category} zh={categoryNames[p.category] ?? p.category} />
                  </span>
                </div>
                <div lang={p.language}>
                  <h2>
                    <TransitionLink
                      href={p.href}
                      target={p.external ? '_blank' : undefined}
                      rel={p.external ? 'noreferrer' : undefined}
                    >
                      {p.title}
                    </TransitionLink>
                  </h2>
                  <p>{p.description}</p>
                </div>
                <TransitionLink
                  href={p.href}
                  target={p.external ? '_blank' : undefined}
                  rel={p.external ? 'noreferrer' : undefined}
                  aria-label={`Read ${p.title}`}
                  className="anim-icon-host"
                >
                  <ExternalArrowIcon size={18} />
                </TransitionLink>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <section className="writing-shelf" aria-labelledby="writing-shelf-heading">
        <div className="writing-shelf-head">
          <h2 id="writing-shelf-heading">
            <Localized en="Reading & drafting shelf" zh="在写与阅读线索" />
          </h2>
          <span><Localized en="Notes in progress" zh="持续整理中的研究主题" /></span>
        </div>
        <div className="writing-shelf-grid">
          {shelfTopics.map(topic => (
            <div key={topic.titleEn} className="writing-shelf-item">
              <span className="writing-shelf-status">
                <Localized en={topic.statusEn} zh={topic.statusZh} />
              </span>
              <h3><Localized en={topic.titleEn} zh={topic.titleZh} /></h3>
              <p><Localized en={topic.descEn} zh={topic.descZh} /></p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
