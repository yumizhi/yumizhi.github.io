'use client';

import { useState } from 'react';
import { Localized, useLanguage } from '../language';
import '../editorial-diagrams.css';

export function SasboDiagram() {
  const [p, setP] = useState(0.36);
  const [u, setU] = useState(0.22);
  const { language } = useLanguage();

  const lowerActive = u < p;
  const upperActive = u > 1 - p;
  const overlapStart = Math.min(p, 1 - p);
  const overlapEnd = Math.max(p, 1 - p);
  const hasOverlap = p > 0.5;
  // Illustrative binary coordinate where enabling the pixel lowers loss (L1 = 0, L0 = 1)
  const fMinus = lowerActive ? 0 : 1;
  const fPlus = upperActive ? 0 : 1;
  const armGrad = (fPlus - fMinus) * (u - 0.5);

  const trackX = 64;
  const trackW = 540;
  const toX = (val: number) => trackX + val * trackW;

  const regionText = lowerActive && upperActive
    ? { en: 'Overlap region: M⁻ = M⁺ = 1 → loss difference cancels (0)', zh: '重叠区：M⁻ = M⁺ = 1 → 损失差抵消为 0' }
    : !lowerActive && !upperActive
      ? { en: 'Neutral gap: M⁻ = M⁺ = 0 → loss difference cancels (0)', zh: '中性空隙：M⁻ = M⁺ = 0 → 损失差抵消为 0' }
      : lowerActive
        ? { en: 'Lower exclusive tail: M⁻ = 1, M⁺ = 0 → pushes p upward', zh: '左独占尾区：M⁻ = 1, M⁺ = 0 → 推动概率 p 上升' }
        : { en: 'Upper exclusive tail: M⁻ = 0, M⁺ = 1 → pushes p upward', zh: '右独占尾区：M⁻ = 0, M⁺ = 1 → 推动概率 p 上升' };

  return (
    <figure id="mask-figure" className="ed-figure sasbo-diagram">
      <div className="ed-stage">
        <div className="ed-toolbar">
          <p className="ed-eyebrow">
            <Localized en="Antithetic Bernoulli Symmetry · δ = M ⊙ E" zh="对偶伯努利区间对称性 · δ = M ⊙ E" />
          </p>
          <span className="ed-readout" aria-live="polite">
            M⁻ = {Number(lowerActive)} · M⁺ = {Number(upperActive)} · g_ARM = {armGrad >= 0 ? '+' : ''}{armGrad.toFixed(2)}
          </span>
        </div>

        <svg
          className="ed-svg"
          viewBox="0 0 660 226"
          aria-label={language === 'zh' ? 'SASBO 对偶掩码抽样区间与交替优化示意' : 'SASBO antithetic mask sampling interval and alternating optimization'}
        >
          {/* Top decomposition strip (borderless editorial hairline) */}
          <text x="64" y="20" fontSize="11.5" className="svg-mono svg-muted">δ = M ⊙ E</text>
          <text x="164" y="20" fontSize="11.5" className="svg-muted">
            {language === 'zh' ? '① 二值坐标掩码 M ~ Bernoulli(σ(φ))' : '1. Binary gate M ~ Bernoulli(σ(φ))'}
          </text>
          <text x="410" y="20" fontSize="11.5" className="svg-muted">
            {language === 'zh' ? '② 连续有界幅度 E ∈ [−ε, ε]' : '2. Bounded amplitude E ∈ [−ε, ε]'}
          </text>
          <line x1="64" y1="32" x2="604" y2="32" stroke="var(--ed-hairline)" strokeWidth="1" />

          {/* Center symmetric interval diagram on [0, 1] */}
          {/* Overlap / neutral highlight band */}
          {hasOverlap && (
            <rect
              x={toX(overlapStart)}
              y="56"
              width={toX(overlapEnd) - toX(overlapStart)}
              height="74"
              rx="4"
              fill="var(--ed-slate-bg)"
            />
          )}

          {/* Midpoint u = 0.5 symmetry axis */}
          <line x1={toX(0.5)} y1="48" x2={toX(0.5)} y2="144" stroke="var(--ed-wire)" strokeWidth="1" strokeDasharray="3 3" />
          <text x={toX(0.5)} y="159" textAnchor="middle" fontSize="10.5" className="svg-mono svg-muted">0.5</text>

          {/* Track 1: M- = 1[u < p] */}
          <text x="52" y="76" textAnchor="end" fontSize="12" className="svg-mono" fill="var(--ed-blue-ink)">M⁻</text>
          <rect x={trackX} y="65" width={trackW} height="14" rx="7" fill="var(--ed-slate-bg)" />
          <rect x={trackX} y="65" width={Math.max(4, p * trackW)} height="14" rx="7" fill="var(--ed-blue-stroke)" opacity="0.72" />
          <text x={toX(p)} y="57" textAnchor="middle" fontSize="10.5" className="svg-mono" fill="var(--ed-blue-ink)">p = {p.toFixed(2)}</text>

          {/* Track 2: M+ = 1[u > 1 - p] */}
          <text x="52" y="118" textAnchor="end" fontSize="12" className="svg-mono" fill="var(--ed-warm-ink)">M⁺</text>
          <rect x={trackX} y="107" width={trackW} height="14" rx="7" fill="var(--ed-slate-bg)" />
          <rect x={toX(1 - p)} y="107" width={Math.max(4, p * trackW)} height="14" rx="7" fill="var(--ed-warm-stroke)" opacity="0.78" />
          <text x={toX(1 - p)} y="138" textAnchor="middle" fontSize="10.5" className="svg-mono" fill="var(--ed-warm-ink)">1 − p = {(1 - p).toFixed(2)}</text>

          {/* Axis endpoints */}
          <text x={trackX} y="159" textAnchor="middle" fontSize="10.5" className="svg-mono svg-muted">0</text>
          <text x={trackX + trackW} y="159" textAnchor="middle" fontSize="10.5" className="svg-mono svg-muted">1</text>

          {/* Shared uniform draw u cursor spanning both tracks */}
          <line x1={toX(u)} y1="54" x2={toX(u)} y2="132" stroke="var(--ed-accent)" strokeWidth="2" />
          <circle cx={toX(u)} cy="72" r="4.5" fill={lowerActive ? 'var(--ed-accent)' : 'var(--background)'} stroke="var(--ed-accent)" strokeWidth="1.8" />
          <circle cx={toX(u)} cy="114" r="4.5" fill={upperActive ? 'var(--ed-accent)' : 'var(--background)'} stroke="var(--ed-accent)" strokeWidth="1.8" />
          <text x={toX(u)} y="46" textAnchor="middle" fontSize="11" className="svg-mono" fill="var(--ed-accent)">u = {u.toFixed(2)}</text>

          {/* Bottom 3-step alternating loop without boxes */}
          <line x1="64" y1="176" x2="604" y2="176" stroke="var(--ed-hairline)" strokeWidth="1" />
          <g transform="translate(64, 196)">
            <circle cx="5" cy="-4" r="3.5" fill="var(--ed-blue-ink)" />
            <text x="16" y="0" fontSize="11.5" fontWeight="600">
              {language === 'zh' ? 'ARM 更新 φ' : 'ARM update φ'}
            </text>
            <text x="16" y="16" fontSize="10.5" className="svg-muted">
              {language === 'zh' ? '两次前向估算离散梯度' : '2 forward passes · unbiased'}
            </text>

            <line x1="168" y1="-4" x2="196" y2="-4" stroke="var(--ed-wire)" strokeWidth="1.2" />
            <circle cx="206" cy="-4" r="3.5" fill="var(--ed-warm-ink)" />
            <text x="217" y="0" fontSize="11.5" fontWeight="600">
              {language === 'zh' ? '更新激活幅度 E' : 'Optimize active E'}
            </text>
            <text x="217" y="16" fontSize="10.5" className="svg-muted">
              {language === 'zh' ? '固定 M，梯度投影至 [−ε, ε]' : 'fixed M · clip to [−ε, ε]'}
            </text>

            <line x1="366" y1="-4" x2="394" y2="-4" stroke="var(--ed-wire)" strokeWidth="1.2" />
            <circle cx="404" cy="-4" r="3.5" fill="var(--ed-sage-ink)" />
            <text x="415" y="0" fontSize="11.5" fontWeight="600">
              {language === 'zh' ? '按概率二分剪枝' : 'Rank & binary prune'}
            </text>
            <text x="415" y="16" fontSize="10.5" className="svg-muted">
              {language === 'zh' ? '剔除收敛后的冗余坐标' : 'drop redundant entries'}
            </text>
          </g>
        </svg>

        <div className="ed-controls-row">
          <label className="ed-slider-field">
            <span>p</span>
            <input
              type="range"
              min="0.08"
              max="0.92"
              step="0.02"
              value={p}
              onChange={e => setP(Number(e.target.value))}
              aria-label={language === 'zh' ? '选择概率 p' : 'Selection probability p'}
            />
            <strong>{p.toFixed(2)}</strong>
          </label>
          <label className="ed-slider-field">
            <span>u</span>
            <input
              type="range"
              min="0.02"
              max="0.98"
              step="0.02"
              value={u}
              onChange={e => setU(Number(e.target.value))}
              aria-label={language === 'zh' ? '共享均匀抽样 u' : 'Shared uniform draw u'}
            />
            <strong>{u.toFixed(2)}</strong>
          </label>
          <span className="ed-readout" aria-live="polite">
            <Localized {...regionText} />
          </span>
        </div>
      </div>
      <figcaption>
        <strong><Localized en="Why antithetic sampling cancels variance." zh="对偶抽样为何降低梯度方差。" /></strong>{' '}
        <Localized
          en="Both binary gates read the same uniform draw u ∈ [0, 1]. Whenever u falls in the shared middle (both 0 or both 1), F(M⁺) − F(M⁻) vanishes; only draws in the exclusive tails move the coordinate logit φ."
          zh="两张掩码共用同一个随机抽样 u ∈ [0, 1]。当 u 落入共同为 0 或共同为 1 的中部区间时，损失差自然抵消为零；仅独占尾区的样本推动坐标参数 φ 更新。"
        />
      </figcaption>
    </figure>
  );
}
