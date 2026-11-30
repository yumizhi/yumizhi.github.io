'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useReducedMotionPreference } from '../use-reduced-motion-preference';
import { Localized, useLanguage } from '../language';

type Study = 'projection' | 'masks' | 'handoff';

const studies = {
  projection: {
    id: 'trajectory-figure',
    en: 'One sampling step, shown in two dimensions. The horizontal direction stands for the span of recent text updates. Removing the horizontal component of the raw watermark update leaves the upright residual. Its length is scaled separately in the next equation.',
    zh: '把一次采样更新画在二维截面上。横向代表近期文本更新张成的子空间。原始水印方向减去横向分量后，留下竖直的正交残差。下一组公式再决定给它多大权重。',
  },
  masks: {
    id: 'mask-figure',
    en: 'Two gates for one coordinate. The shaded intervals have the same length, so either gate opens with the same probability. A single uniform draw is read against both intervals. Moving the line shows the possible draws for this fixed probability.',
    zh: '同一坐标的两个开关。两段阴影等长，因此每个开关被选中的概率相同。两行共用一次均匀抽样；竖线落在哪段阴影里，对应的开关就打开。移动竖线展示的是给定概率下可能抽到的位置。',
  },
  handoff: {
    id: 'handoff-figure',
    en: 'One meta-learning task. The support group proposes a change. The held-out query model evaluates the proposal. Its gradient updates the saved task input, and projection returns the next candidate to the pixel budget.',
    zh: '一轮元学习任务。支持模型提出候选改动，留出的查询模型在候选点计算梯度。该梯度更新本轮保存的输入，随后投影将下一轮候选限制在像素预算内。',
  },
} as const;

export function ScrollStudy({ kind }: { kind: Study }) {
  const ref = useRef<HTMLElement>(null);
  const { language } = useLanguage();
  const reduced = useReducedMotionPreference();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 88%', 'end 48%'] });
  const arrowX = useTransform(scrollYProgress, [0, 1], [268, 106]);
  const drawX = useTransform(scrollYProgress, [0, 1], [83, 305]);
  const zh = language === 'zh';
  const study = studies[kind];

  return <figure ref={ref} id={study.id} className="scroll-study">
    <svg viewBox="0 0 400 165" aria-hidden="true" fill="none" className="study-drawing">
      {kind === 'projection' && <>
        <path className="guide" d="M42 130 H360 M106 33 V130" />
        <path className="ghost" d="M106 130 L268 39 M106 39 H268" />
        <motion.line className="ink" x1="106" y1="130" x2={reduced ? 106 : arrowX} y2="39" />
        <motion.circle className="point" cx={reduced ? 106 : arrowX} cy="39" r="4.5" />
        <circle className="origin" cx="106" cy="130" r="3.5" />
        <text x="106" y="22" textAnchor="middle">{zh ? '保留的残差' : 'Retained residual'}</text>
        <text x="269" y="24" textAnchor="middle">{zh ? '原始更新' : 'Raw update'}</text>
        <text x="350" y="151" textAnchor="end">{zh ? '近期文本方向' : 'Recent text direction'}</text>
      </>}
      {kind === 'masks' && <>
        <text x="70" y="24">{zh ? '共享一次均匀抽样' : 'One shared uniform draw'}</text>
        {[55, 100].map((y, i) => <g key={y}>
          <text x="56" y={y + 5} textAnchor="end">{i === 0 ? 'M⁻' : 'M⁺'}</text>
          <rect className="track" x="70" y={y - 6} width="260" height="12" rx="6" />
          <rect className="interval" x={i === 0 ? 70 : 252} y={y - 6} width="78" height="12" rx="6" />
        </g>)}
        <motion.line className="ink" x1={reduced ? 291 : drawX} x2={reduced ? 291 : drawX} y1="36" y2="118" />
        <text x="70" y="142">0</text><text x="330" y="142" textAnchor="end">1</text>
      </>}
      {kind === 'handoff' && <>
        <path className="guide" d="M38 89 C80 89 79 43 127 43 H217 C266 43 267 89 318 89 H364" />
        <path className="ghost" d="M38 89 Q155 155 318 89" />
        <motion.path className="ink" style={{pathLength: reduced ? 1 : scrollYProgress}} d="M38 89 C80 89 79 43 127 43 H217 C266 43 267 89 318 89 H364"/>
        {[[38,89],[127,43],[217,43],[318,89]].map(([x,y]) => <circle key={x} className="origin" cx={x} cy={y} r="3.5" />)}
        <text x="36" y="72" textAnchor="middle">{zh ? '输入' : 'Input'}</text>
        <text x="124" y="25" textAnchor="middle">{zh ? '支持组' : 'Support'}</text>
        <text x="218" y="25" textAnchor="middle">{zh ? '查询模型' : 'Query'}</text>
        <text x="324" y="72" textAnchor="middle">{zh ? '稀疏投影' : 'Project'}</text>
        <text x="174" y="149" textAnchor="middle">{zh ? '更新作用于保存的输入' : 'Apply update to saved input'}</text>
      </>}
    </svg>
    <figcaption><Localized en={study.en} zh={study.zh} /></figcaption>
  </figure>;
}
