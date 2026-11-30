'use client';

import { useEffect, useRef, useState } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GrainGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { asset } from '@/lib/paths';
import { useLanguage } from '../language';
import { RemotionStage, type RemotionAct } from '../remotion-stage';

const ACTS: readonly RemotionAct[] = [
  {
    id: 'arm',
    frame: 0,
    endFrame: 99,
    label: { en: 'Antithetic ARM Masks', zh: '对偶伯努利抽样' },
    summary: {
      en: 'Couples binary gates M⁻ = 1[u < p] and M⁺ = 1[u > 1 − p] through a shared uniform draw u ~ U(0,1)',
      zh: '通过同一次均匀抽样 u ~ U(0,1) 耦合对偶二值掩码 M⁻ 与 M⁺，在整张掩码上估计离散坐标梯度',
    },
  },
  {
    id: 'amplitude',
    frame: 100,
    endFrame: 199,
    label: { en: 'Bounded Amplitude E', zh: '有界连续幅度更新' },
    summary: {
      en: 'Holds binary support M fixed while refining continuous amplitudes E ∈ [−ε, +ε] on active coordinates',
      zh: '保持当前二值掩码 M 固定，仅在已打开的坐标子集上沿输入梯度优化有界连续幅度 E ∈ [−ε, +ε]',
    },
  },
  {
    id: 'prune',
    frame: 200,
    endFrame: 299,
    label: { en: 'Binary Prefix Pruning', zh: '概率排序二分剪枝' },
    summary: {
      en: 'Orders active coordinates by p_j = σ(φ_j) and halves prefix length logarithmically to remove scaffolding gates',
      zh: '按伯努利选中概率 p_j = σ(φ_j) 降序排列，对前缀长度执行对数二分搜索以剥离早期过渡坐标',
    },
  },
] as const;

const CELLS = Array.from({ length: 36 }, (_, idx) => {
  const r = Math.floor(idx / 6);
  const c = idx % 6;
  const rank = [14, 21, 15, 27, 8, 20, 9, 26, 22, 13, 3, 31].indexOf(idx);
  const baseProb = rank === 0 ? 0.94 : rank === 1 ? 0.9 : rank === 2 ? 0.86 : rank === 3 ? 0.82 : rank > 3 ? 0.62 - rank * 0.03 : 0.14;
  return { idx, r, c, rank, baseProb };
});

function ArmWaveCanvas({ frame, dark }: { frame: number; dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = 380;
    const H = 82;
    ctx.clearRect(0, 0, W, H);

    const plum = dark ? '#d8a4ec' : '#6a005f';
    const faint = dark ? 'rgba(244,244,246,0.14)' : 'rgba(24,24,27,0.12)';

    ctx.strokeStyle = faint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, H / 2);
    ctx.lineTo(W - 8, H / 2);
    ctx.stroke();

    const shrink = interpolate(frame, [0, 260], [1, 0.22], { extrapolateRight: 'clamp' });
    ctx.strokeStyle = plum;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 8; x <= W - 8; x += 4) {
      const t = (x - 8) / (W - 16);
      const env = (1 - 0.7 * t) * shrink;
      const y = H / 2 + Math.sin(t * 17 - frame * 0.14) * 24 * env * Math.cos(t * 6 + frame * 0.04);
      if (x === 8) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [frame, dark]);

  return (
    <canvas
      ref={ref}
      width={380}
      height={82}
      className="apple-visual-canvas"
      style={{ width: '100%', height: 70, display: 'block' }}
      aria-label="ARM gradient variance trace"
    />
  );
}

function SasboComposition({ dark, zh, hasWebGL }: { dark: boolean; zh: boolean; hasWebGL: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const act = frame < 100 ? 0 : frame < 200 ? 1 : 2;
  const sweepCol = (frame * 0.1) % 6;
  const ampSpring = spring({
    frame: Math.max(0, frame - 100),
    fps,
    config: { damping: 16, stiffness: 110 },
  });
  const pruneStep = frame < 200 ? 10 : frame < 235 ? 7 : frame < 268 ? 5 : 4;

  // Strict Monochrome + Restrained NJU Plum Palette
  const cardBg = dark ? 'rgba(24, 23, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  const border = dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(24, 20, 34, 0.1)';
  const ink = dark ? '#f4f4f6' : '#18181b';
  const muted = dark ? '#a1a1aa' : '#52525b';
  const plum = dark ? '#d8a4ec' : '#6a005f';
  const plumSoft = dark ? 'rgba(216, 164, 236, 0.14)' : 'rgba(106, 0, 95, 0.08)';

  const topChannels = CELLS.filter(c => c.rank >= 0 && c.rank < 10).sort((a, b) => a.rank - b.rank);

  return (
    <AbsoluteFill
      style={{
        fontFamily: '"Inter Variable", "Noto Sans SC Variable", system-ui, sans-serif',
        color: ink,
        background: dark ? '#131218' : '#f8f7fa',
        padding: '26px 30px',
        display: 'grid',
        gridTemplateColumns: '1.08fr 1.15fr',
        gap: 22,
        overflow: 'hidden',
      }}
    >
      {hasWebGL && (
        <div style={{ position: 'absolute', inset: 0, opacity: dark ? 0.2 : 0.26, pointerEvents: 'none' }}>
          <GrainGradient
            style={{ width: '100%', height: '100%' }}
            colorBack={dark ? '#131218' : '#f8f7fa'}
            colors={dark ? ['#2b1933', '#1c1b24', '#23162b', '#16151c'] : ['#f1eaf5', '#efedf4', '#f5eff8', '#eceaf0']}
            softness={0.88}
            intensity={0.26}
            noise={0.08}
            speed={0}
            frame={frame * 0.45}
          />
        </div>
      )}

      {/* LEFT PANEL: Binary Coordinate Gate Matrix M ∈ {0, 1} */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: cardBg,
          borderRadius: 18,
          border: `1.5px solid ${act === 0 ? plum : border}`,
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', color: plum }}>
              {zh ? '离散—连续显式分解 · δ = M ⊙ E' : 'EXACT FACTORIZATION · δ = M ⊙ E'}
            </span>
            <h4 style={{ margin: '3px 0 0', fontSize: 15.5, fontWeight: 720 }}>
              {zh ? '严格二值坐标开关 M_j ∈ {0, 1}' : 'Strictly Binary Coordinate Gates M_j ∈ {0, 1}'}
            </h4>
          </div>
          <code
            style={{
              padding: '5px 10px',
              borderRadius: 9,
              background: plumSoft,
              fontSize: 12,
              fontWeight: 700,
              color: plum,
            }}
          >
            {act < 2 ? 'M⁻ ⇄ M⁺' : 'Prefix k*'}
          </code>
        </div>

        {/* 6x6 Monochrome-Plum Gate Grid Over Subtle Image Patch */}
        <div
          style={{
            position: 'relative',
            borderRadius: 14,
            overflow: 'hidden',
            border: `1px solid ${border}`,
            aspectRatio: '1.38 / 1',
          }}
        >
          <img
            src={asset('/images/research-motion/sasbo-clean.webp')}
            alt=""
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: dark ? 0.24 : 0.2,
              filter: 'grayscale(0.65) contrast(1.05)',
            }}
          />
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              width: '100%',
              height: '100%',
              padding: 12,
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gridTemplateRows: 'repeat(6, 1fr)',
              gap: 6,
            }}
          >
            {CELLS.map(cell => {
              const isRanked = cell.rank >= 0 && cell.rank < 10;
              const survives = isRanked && cell.rank < pruneStep;
              const distToSweep = Math.abs(cell.c - sweepCol);
              const inSweep = act === 0 && distToSweep < 0.85;

              return (
                <div
                  key={cell.idx}
                  style={{
                    borderRadius: 7,
                    border: survives
                      ? `1.8px solid ${plum}`
                      : inSweep && isRanked
                        ? `1.4px solid ${ink}`
                        : `1px solid ${border}`,
                    background: survives
                      ? plumSoft
                      : inSweep
                        ? (dark ? 'rgba(244,244,246,0.1)' : 'rgba(24,24,27,0.07)')
                        : (dark ? 'rgba(18, 17, 24, 0.48)' : 'rgba(255, 255, 255, 0.6)'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: act === 2 && isRanked && !survives ? 0.25 : 1,
                  }}
                >
                  {survives && (
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: plum,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Coupled ARM Variance Trace */}
        <div
          style={{
            borderRadius: 11,
            padding: '8px 12px',
            background: dark ? 'rgba(255,255,255,0.03)' : 'rgba(24,20,34,0.03)',
            border: `1px solid ${border}`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.2, color: muted, marginBottom: 2 }}>
            <span>{zh ? '对偶损失差分梯度 (F(M⁺) − F(M⁻))(u − ½)' : 'Antithetic difference (F(M⁺) − F(M⁻))(u − ½)'}</span>
            <strong style={{ color: ink }}>{zh ? '确定性坐标方差归零' : 'Settled gates cancel'}</strong>
          </div>
          <ArmWaveCanvas frame={frame} dark={dark} />
        </div>
      </div>

      {/* RIGHT PANEL: Symbolic Probability Ordering, Bounded Amplitude E & Prefix Halving */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: cardBg,
          borderRadius: 18,
          border: `1.5px solid ${act > 0 ? plum : border}`,
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', color: plum }}>
              {act === 0
                ? (zh ? '阶段 01 · 伯努利门控概率 p_j = σ(φ_j)' : 'ACT 01 · BERNOULLI LOGITS p_j = σ(φ_j)')
                : act === 1
                  ? (zh ? '阶段 02 · 有界连续幅度更新 E_j ∈ [−ε, +ε]' : 'ACT 02 · BOUNDED AMPLITUDES E_j ∈ [−ε, +ε]')
                  : (zh ? '阶段 03 · 概率降序前缀二分搜索' : 'ACT 03 · MONOTONE PREFIX BINARY SEARCH')}
            </span>
            <h4 style={{ margin: '3px 0 0', fontSize: 15.5, fontWeight: 720 }}>
              {zh ? '候选坐标排序、幅度精修与对数剪枝' : 'Coordinate Ranking, Amplitude Refinement & Pruning'}
            </h4>
          </div>
          <code style={{ fontSize: 11.5, color: muted, fontWeight: 650 }}>
            {act === 0 ? '∇_φ R(φ)' : act === 1 ? '−ε ≤ E_j ≤ +ε' : 'O(log ‖M‖₀)'}
          </code>
        </div>

        {/* 10 Symbolic Coordinate Rows (Monochrome + Plum) */}
        <div style={{ display: 'grid', gap: 10, margin: '8px 0' }}>
          {topChannels.map((ch, idx) => {
            const alive = idx < pruneStep;
            const prob = act === 0
              ? interpolate(frame, [0, 90], [0.48, ch.baseProb], { extrapolateRight: 'clamp' })
              : ch.baseProb;
            const signedAmp = ((idx % 2 === 0 ? 1 : -0.82) * (0.94 - idx * 0.06) * (act >= 1 ? ampSpring : 0.25));

            return (
              <div
                key={ch.idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '62px 1fr 74px',
                  alignItems: 'center',
                  gap: 10,
                  opacity: alive ? 1 : 0.28,
                }}
              >
                <span style={{ fontSize: 11.5, fontFamily: 'ui-monospace, monospace', fontWeight: 650, whiteSpace: 'nowrap', color: alive ? ink : muted }}>
                  c_({idx + 1})
                </span>
                <div
                  style={{
                    height: 14,
                    borderRadius: 5,
                    background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(24,20,38,0.06)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {act === 1 ? (
                    <>
                      <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: muted }} />
                      <div
                        style={{
                          position: 'absolute',
                          top: 2,
                          bottom: 2,
                          left: signedAmp >= 0 ? '50%' : `${50 + signedAmp * 46}%`,
                          width: `${Math.abs(signedAmp) * 46}%`,
                          borderRadius: 3,
                          background: signedAmp >= 0 ? plum : ink,
                        }}
                      />
                    </>
                  ) : (
                    <div
                      style={{
                        width: `${prob * 100}%`,
                        height: '100%',
                        borderRadius: 5,
                        background: alive ? (idx < 4 ? plum : ink) : muted,
                      }}
                    />
                  )}
                </div>
                <span style={{ fontSize: 11, fontFamily: 'ui-monospace, monospace', textAlign: 'right', fontWeight: 600, color: alive ? ink : muted }}>
                  {act === 1
                    ? (signedAmp >= 0 ? '+E_j ≤ ε' : '−E_j ≥ −ε')
                    : alive
                      ? 'M_j = 1'
                      : 'M_j = 0'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom Conceptual Invariant Note */}
        <div
          style={{
            padding: '10px 13px',
            borderRadius: 11,
            background: plumSoft,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
          }}
        >
          <span style={{ color: muted }}>
            {zh ? '当 M_j = 0 时，对应幅度与范数贡献恒为零' : 'When M_j = 0, amplitude & norm contribution vanish'}
          </span>
          <strong style={{ fontFamily: 'ui-monospace, monospace', color: ink }}>
            p_(1) ≥ p_(2) ≥ … ≥ p_(k*)
          </strong>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function SasboDiagram() {
  const [hasWebGL, setHasWebGL] = useState(false);
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();
  const zh = language === 'zh';

  useEffect(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    setHasWebGL(Boolean(gl));
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);

  return (
    <RemotionStage
      id="mask-figure"
      eyebrow={{
        en: 'SASBO · Stochastic Binary Coordinate Gates & Bounded Amplitudes',
        zh: 'SASBO · 随机二值坐标掩码与有界连续幅度交替优化',
      }}
      captionLead={{
        en: 'Direct discrete subset optimization without ℓ₁ relaxation.',
        zh: '不依赖 ℓ₁ 凸松弛的直接离散子集寻优。',
      }}
      captionBody={{
        en: 'Paired antithetic uniform draws estimate Bernoulli logit gradients across full binary masks M⁻ and M⁺, projected gradient steps refine bounded continuous amplitudes E on active gates, and monotone prefix binary search strips away redundant scaffolding coordinates.',
        zh: '成对对偶抽样在完整二值掩码 M⁻ 与 M⁺ 上无偏估计伯努利门控梯度，投影梯度步在激活位置上精修有界连续幅度 E，最后依选中概率降序做对数级二分前缀搜索以剔除早期过渡坐标。',
      }}
      acts={ACTS}
      durationInFrames={300}
      fps={30}
      width={1120}
      height={560}
      defaultReducedFrame={275}
      component={SasboComposition}
      inputProps={{ dark, zh, hasWebGL }}
    />
  );
}
