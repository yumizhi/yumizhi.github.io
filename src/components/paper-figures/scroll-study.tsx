'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useReducedMotionPreference } from '../use-reduced-motion-preference';
import { Localized, useLanguage } from '../language';

type Study = 'masks' | 'handoff';

const studies = {
  masks: {
    id: 'mask-figure',
    en: 'Two gates for one coordinate. The shaded intervals have the same length, so either gate opens with the same probability. A single uniform draw is read against both intervals. The filled dot marks an open gate. Between the two intervals both gates are closed.',
    zh: '同一坐标的两个开关。两段阴影等长，因此每个开关被选中的概率相同。两行共用一次均匀抽样；竖线落在哪段阴影里，对应的开关就打开。实心圆点表示开关打开。竖线落在两段阴影之间时，两个开关都关闭。',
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
  const drawX = useTransform(scrollYProgress, [0, 1], [83, 305]);
  const lowerGate = useTransform(drawX, x => x < 148 ? 1 : 0);
  const upperGate = useTransform(drawX, x => x > 252 ? 1 : 0);
  const zh = language === 'zh';
  const study = studies[kind];

  return <figure ref={ref} id={study.id} className="scroll-study">
    <svg viewBox="0 0 400 165" aria-hidden="true" fill="none" className="study-drawing">
      {kind === 'masks' && <>
        <text x="70" y="24">{zh ? '共享一次均匀抽样' : 'One shared uniform draw'}</text>
        {[55, 100].map((y, i) => <g key={y}>
          <text x="56" y={y + 5} textAnchor="end">{i === 0 ? 'M⁻' : 'M⁺'}</text>
          <rect className="track" x="70" y={y - 6} width="260" height="12" rx="6" />
          <rect className="interval" x={i === 0 ? 70 : 252} y={y - 6} width="78" height="12" rx="6" />
          <circle cx="350" cy={y} r="5" className="gate-outline"/>
          <motion.circle cx="350" cy={y} r="5" className="point" style={{ opacity: reduced ? i : (i === 0 ? lowerGate : upperGate) }}/>
        </g>)}
        <motion.line className="ink" x1={reduced ? 291 : drawX} x2={reduced ? 291 : drawX} y1="36" y2="118" />
        <text x="70" y="142">0</text><text x="330" y="142" textAnchor="end">1</text>
      </>}
      {kind === 'handoff' && <>
        <defs><marker id="sam-tip" orient="auto" markerWidth="7" markerHeight="7" refX="6" refY="3.5">
          <path d="M0 0 L7 3.5 L0 7 Z" fill="var(--paper-caption)"/>
        </marker></defs>
        <g stroke="var(--paper-caption)" strokeWidth="1.3" markerEnd="url(#sam-tip)">
          <path d="M66 67 H147"/><path d="M188 67 H267"/>
          <path d="M295 76 V122 H226"/><path d="M48 77 V122 H172"/><path d="M198 130 V141"/>
        </g>
        <g textAnchor="middle">
          <text x="48" y="50">{zh ? '保存输入' : 'Save input'}</text><text x="48" y="72">xᵢ</text>
          <text x="169" y="50">{zh ? '支持组提案' : 'Support proposal'}</text><text x="169" y="72">xᵢ,ₖ</text>
          <text x="295" y="50">{zh ? '查询模型' : 'Query model'}</text><text x="295" y="72">∇Lq</text>
          <text x="198" y="127">{zh ? '更新' : 'Update'}</text>
          <text x="198" y="158">{zh ? '投影到像素预算' : 'Project to the pixel budget'}</text>
        </g>
      </>}
    </svg>
    <figcaption><Localized en={study.en} zh={study.zh} /></figcaption>
  </figure>;
}
