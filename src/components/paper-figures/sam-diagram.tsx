'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Localized, useLanguage } from '../language';
import '../editorial-diagrams.css';

const surrogates = [
  { name: 'VGG19', cx: 88, cy: 52 },
  { name: 'VGG16', cx: 156, cy: 52 },
  { name: 'ResNet101', cx: 64, cy: 112 },
  { name: 'ResNet152', cx: 180, cy: 112 },
  { name: 'DenseNet201', cx: 88, cy: 172 },
  { name: 'DenseNet169', cx: 156, cy: 172 },
] as const;

const episodeRoles = [
  { query: 3, unused: 5, label: { en: 'Episode i', zh: '任务第 i 轮' } },
  { query: 1, unused: 4, label: { en: 'Episode i + 1', zh: '任务第 i + 1 轮' } },
  { query: 4, unused: 0, label: { en: 'Episode i + 2', zh: '任务第 i + 2 轮' } },
] as const;

export function SamDiagram() {
  const [episode, setEpisode] = useState(0);
  const { language } = useLanguage();
  const current = episodeRoles[episode];
  const queryModel = surrogates[current.query];

  return (
    <figure id="handoff-figure" className="ed-figure sam-diagram">
      <div className="ed-stage">
        <div className="ed-toolbar">
          <p className="ed-eyebrow">
            <Localized en="Episodic Support–Query Transfer & Pixel Projection" zh="支持—查询双层迁移与精确像素投影" />
          </p>
          <button
            type="button"
            className="ed-action-btn"
            onClick={() => setEpisode(prev => (prev + 1) % episodeRoles.length)}
          >
            <RefreshCw size={13} aria-hidden="true" />
            <Localized en="Rotate query role" zh="轮换查询模型" />
          </button>
        </div>

        <svg
          className="ed-svg"
          viewBox="0 0 704 232"
          aria-label={language === 'zh' ? 'SAM 替代模型环、留一查询梯度与像素预算投影示意' : 'SAM surrogate ensemble ring, held-out query feedback, and top-k RGB pixel projection'}
        >
          {/* Zone 1: Surrogate Pool Ring (Left) */}
          <circle cx="122" cy="112" r="76" fill="none" stroke="var(--ed-hairline)" strokeWidth="1" strokeDasharray="3 4" />
          <text x="122" y="20" textAnchor="middle" fontSize="11" className="svg-mono svg-muted">
            {language === 'zh' ? '可访问替代池 (6 冻结模型)' : 'SURROGATE POOL (6 FROZEN)'}
          </text>

          {/* Connecting spokes from active Support models to center consensus */}
          {surrogates.map((m, idx) => {
            const isQuery = idx === current.query;
            const isUnused = idx === current.unused;
            const isSupport = !isQuery && !isUnused;
            return (
              <g key={m.name}>
                {isSupport && (
                  <line x1={m.cx} y1={m.cy} x2="262" y2="92" stroke="var(--ed-blue-stroke)" strokeWidth="1.2" opacity="0.65" />
                )}
                {isQuery && (
                  <path
                    d={`M ${m.cx} ${m.cy} Q 212 162 254 162`}
                    fill="none"
                    stroke="var(--ed-warm-ink)"
                    strokeWidth="1.6"
                    strokeDasharray="4 3"
                  />
                )}
                <circle
                  cx={m.cx}
                  cy={m.cy}
                  r={isQuery ? 13 : 10}
                  fill={isQuery ? 'var(--ed-warm-bg)' : isSupport ? 'var(--ed-blue-bg)' : 'var(--ed-slate-bg)'}
                  stroke={isQuery ? 'var(--ed-warm-ink)' : isSupport ? 'var(--ed-blue-ink)' : 'var(--ed-wire)'}
                  strokeWidth={isQuery ? 1.8 : 1.3}
                />
                <text
                  x={m.cx}
                  y={m.cy + (m.cy < 100 ? -16 : 24)}
                  textAnchor="middle"
                  fontSize="9.5"
                  className="svg-mono"
                  fill={isQuery ? 'var(--ed-warm-ink)' : isUnused ? 'var(--ed-muted)' : 'var(--ed-ink)'}
                  fontWeight={isQuery ? '650' : '500'}
                >
                  {m.name}
                </text>
              </g>
            );
          })}

          {/* Zone 2: Inner Consensus & Outer Query Filter (Center-Left) */}
          <g transform="translate(262, 54)">
            <text x="0" y="10" fontSize="11" className="svg-mono" fill="var(--ed-blue-ink)">
              {language === 'zh' ? '内层支持共识' : 'INNER SUPPORT'}
            </text>
            <text x="0" y="28" fontSize="12.5" fontWeight="620">xᵢ → xᵢ,ₖ</text>
            <text x="0" y="45" fontSize="10.5" className="svg-mono svg-muted">G = Σ wₛ ∇Lₛ</text>
            <line x1="0" y1="58" x2="128" y2="58" stroke="var(--ed-hairline)" strokeWidth="1" />

            <text x="0" y="82" fontSize="11" className="svg-mono" fill="var(--ed-warm-ink)">
              {language === 'zh' ? `外层查询 (${queryModel.name})` : `OUTER QUERY (${queryModel.name})`}
            </text>
            <text x="0" y="100" fontSize="12.5" fontWeight="620">vᵢ = xᵢ + β sign(qᵢ)</text>
            <text x="0" y="117" fontSize="10.5" className="svg-mono svg-muted">qᵢ = ∇L_q(xᵢ,ₖ)</text>
          </g>

          {/* Flow arrow from Meta Update to Projection */}
          <line x1="406" y1="112" x2="438" y2="112" stroke="var(--ed-wire)" strokeWidth="1.5" />
          <path d="M 433 108 L 440 112 L 433 116" fill="none" stroke="var(--ed-wire)" strokeWidth="1.4" />

          {/* Zone 3: Closed-form Top-k Pixel Projection */}
          <g transform="translate(450, 50)">
            <text x="0" y="14" fontSize="11" className="svg-mono" fill="var(--ed-sage-ink)">
              {language === 'zh' ? '闭式像素投影 𝒫(vᵢ)' : 'PROJECTION 𝒫(vᵢ)'}
            </text>
            <text x="0" y="34" fontSize="11" className="svg-muted">
              <tspan x="0">{language === 'zh' ? '按三通道误差降幅 Sᵢ' : 'Keep top-k pixels'}</tspan>
              <tspan x="0" dy="13">{language === 'zh' ? '保留前 k 像素' : 'by RGB saving Sᵢ'}</tspan>
            </text>

            {/* Visual 2-pixel comparison bars */}
            <text x="0" y="60" fontSize="10.5" className="svg-mono svg-muted">A (a, 0, 0)</text>
            <rect x="0" y="67" width="82" height="8" rx="4" fill="var(--ed-slate-bg)" />
            <rect x="0" y="67" width="54" height="8" rx="4" fill="var(--ed-wire)" opacity="0.65" />
            <text x="88" y="75" fontSize="10" className="svg-mono svg-muted">2aε−ε²</text>

            <text x="0" y="96" fontSize="10.5" className="svg-mono" fill="var(--ed-sage-ink)" fontWeight="650">B (ε, ε, ε)</text>
            <rect x="0" y="103" width="82" height="8" rx="4" fill="var(--ed-slate-bg)" />
            <rect x="0" y="103" width="76" height="8" rx="4" fill="var(--ed-sage-ink)" />
            <text x="88" y="111" fontSize="10" className="svg-mono" fill="var(--ed-sage-ink)" fontWeight="650">3ε² ✓</text>

            <text x="0" y="136" fontSize="10.5" className="svg-mono svg-muted">ε &lt; a &lt; 2ε → retain B</text>
          </g>

          {/* Isolation wall before Unseen Target Classifiers */}
          <line x1="596" y1="30" x2="596" y2="196" stroke="var(--ed-rule-strong)" strokeWidth="1.2" strokeDasharray="4 4" />
          <g transform="translate(612, 72)">
            <text x="0" y="10" fontSize="10.5" className="svg-mono svg-muted">
              {language === 'zh' ? '独立黑盒' : 'HELD-OUT'}
            </text>
            <text x="0" y="30" fontSize="13" fontWeight="650">6 Targets</text>
            <text x="0" y="48" fontSize="10.5" className="svg-muted">
              {language === 'zh' ? '零梯度反馈' : 'Zero feedback'}
            </text>
            <text x="0" y="64" fontSize="10.5" className="svg-muted">
              {language === 'zh' ? '仅最终评估' : 'Eval only'}
            </text>
          </g>
        </svg>

        <div className="ed-controls-row">
          <span className="ed-readout" style={{ marginInlineStart: 0 }} aria-live="polite">
            <Localized {...current.label} /> · <Localized en={`Support (4) → Query (${queryModel.name})`} zh={`支持集 (4) → 查询模型 (${queryModel.name})`} />
          </span>
        </div>
      </div>
      <figcaption>
        <strong><Localized en="Rotating query roles prevent surrogate overfitting." zh="轮换查询角色抑制单模型过拟合。" /></strong>{' '}
        <Localized
          en="Click Rotate query role to step across episodes. All six surrogate weights stay frozen; the six held-out target classifiers on the right never supply gradients."
          zh="点击“轮换查询模型”可观察不同轮次中的角色分工。替代池权重全程冻结，右侧六个独立黑盒模型不参与任何优化反馈。"
        />
      </figcaption>
    </figure>
  );
}
