'use client';

import { useEffect, useRef } from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GrainGradient } from '@paper-design/shaders-react';
import { asset } from '@/lib/paths';
import { useLanguage } from '../language';
import { RemotionStage, useCompositionAppearance, type RemotionAct } from '../remotion-stage';

const ACTS: readonly RemotionAct[] = [
  {
    id: 'arm',
    frame: 0,
    endFrame: 99,
    label: { en: 'Antithetic ARM Masks', zh: '对偶伯努利抽样' },
    summary: {
      en: 'Shared uniform draw u ~ U(0,1) couples M⁻ and M⁺, isolating gradient signal on uncertain coordinates',
      zh: '单次均匀抽样 u ~ U(0,1) 耦合对偶掩码 M⁻ 与 M⁺，自动抵消确定性坐标方差',
    },
  },
  {
    id: 'amplitude',
    frame: 100,
    endFrame: 199,
    label: { en: 'Bounded Amplitude E', zh: '有界连续幅度更新' },
    summary: {
      en: 'Optimizes continuous RGB channel amplitudes E ∈ [−ε, +ε] strictly on active binary gates',
      zh: '固定当前二值掩码，在 [−ε, +ε] 区间内联合优化激活通道的连续扰动幅度 E',
    },
  },
  {
    id: 'prune',
    frame: 200,
    endFrame: 299,
    label: { en: 'Binary Prefix Pruning', zh: '概率排序二分剪枝' },
    summary: {
      en: 'Ranks active channels by p_j = σ(φ_j) and halves redundant prefixes to ‖δ‖₀ = 4 channels',
      zh: '按伯努利概率 p_j = σ(φ_j) 降序排列，二分搜索剔除冗余通道至 ‖δ‖₀ = 4',
    },
  },
] as const;

const CELLS = Array.from({ length: 36 }, (_, idx) => {
  const r = Math.floor(idx / 6);
  const c = idx % 6;
  const rank = [14, 21, 15, 27, 8, 20, 9, 26, 22, 13, 3, 31].indexOf(idx);
  const baseProb = rank === 0 ? 0.96 : rank === 1 ? 0.93 : rank === 2 ? 0.89 : rank === 3 ? 0.85 : rank > 3 ? 0.64 - rank * 0.03 : 0.14;
  const channel = idx % 3 === 0 ? 'R' : idx % 3 === 1 ? 'G' : 'B';
  return { idx, r, c, rank, baseProb, channel };
});

function ArmWaveCanvas({ frame, dark }: { frame: number; dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = 380;
    const H = 86;
    ctx.clearRect(0, 0, W, H);

    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.12)' : 'rgba(24,20,38,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, H / 2);
    ctx.lineTo(W - 8, H / 2);
    ctx.stroke();

    // Variance envelope shrinking across frames
    const shrink = interpolate(frame, [0, 260], [1, 0.22], { extrapolateRight: 'clamp' });
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, dark ? '#818cf8' : '#4f46e5');
    grad.addColorStop(0.55, dark ? '#e879f9' : '#9333ea');
    grad.addColorStop(1, '#10b981');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 8; x <= W - 8; x += 4) {
      const t = (x - 8) / (W - 16);
      const env = (1 - 0.72 * t) * shrink;
      const y = H / 2 + Math.sin(t * 18 - frame * 0.16) * 26 * env * Math.cos(t * 7 + frame * 0.05);
      if (x === 8) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [frame, dark]);

  return (
    <canvas
      ref={ref}
      width={380}
      height={86}
      className="apple-visual-canvas"
      style={{ width: '100%', height: 74, display: 'block' }}
      aria-label="ARM gradient variance trace"
    />
  );
}

function SasboComposition({ dark, zh, hasWebGL }: { dark: boolean; zh: boolean; hasWebGL: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const act = frame < 100 ? 0 : frame < 200 ? 1 : 2;
  const sweepCol = (frame * 0.11) % 6;
  const ampSpring = spring({
    frame: Math.max(0, frame - 100),
    fps,
    config: { damping: 15, stiffness: 110 },
  });
  const pruneStep = frame < 200 ? 12 : frame < 235 ? 8 : frame < 268 ? 6 : 4;
  const marginScore = frame < 100
    ? interpolate(frame, [0, 99], [-0.42, 0.08])
    : frame < 200
      ? interpolate(frame, [100, 180], [0.08, 0.74], { extrapolateRight: 'clamp' })
      : interpolate(frame, [200, 299], [0.74, 0.58]);

  const cardBg = dark ? 'rgba(22, 20, 32, 0.8)' : 'rgba(255, 255, 255, 0.86)';
  const border = dark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(106, 0, 95, 0.12)';
  const ink = dark ? '#f8fafc' : '#181523';
  const muted = dark ? 'rgba(226, 232, 240, 0.7)' : 'rgba(55, 48, 74, 0.72)';
  const accent = dark ? '#e879f9' : '#7e22ce';
  const indigo = dark ? '#818cf8' : '#4f46e5';

  const topChannels = CELLS.filter(c => c.rank >= 0).sort((a, b) => a.rank - b.rank);

  return (
    <AbsoluteFill
      style={{
        fontFamily: '"Inter Variable", "Noto Sans SC Variable", system-ui, sans-serif',
        color: ink,
        background: dark
          ? 'radial-gradient(circle at 78% 20%, #29173b 0%, #12111b 58%, #0d0c14 100%)'
          : 'radial-gradient(circle at 78% 20%, #f3e8ff 0%, #f8f7fc 58%, #f1eef8 100%)',
        padding: '26px 30px',
        display: 'grid',
        lineHeight: 1.3,
        gridTemplateRows: 'minmax(0, 1fr)',
        gridTemplateColumns: '1.08fr 1.18fr',
        gap: 22,
        overflow: 'hidden',
      }}
    >
      {hasWebGL && (
        <div style={{ position: 'absolute', inset: 0, opacity: dark ? 0.3 : 0.38, pointerEvents: 'none' }}>
          <GrainGradient
            style={{ width: '100%', height: '100%' }}
            colorBack={dark ? '#0e0d16' : '#faf8fd'}
            colors={dark ? ['#6b21a8', '#312e81', '#86198f', '#1e1b4b'] : ['#e9d5ff', '#e0e7ff', '#fae8ff', '#ede9fe']}
            softness={0.8}
            intensity={0.36}
            noise={0.15}
            speed={0}
            frame={frame * 0.5}
          />
        </div>
      )}

      {/* LEFT PANEL: Antithetic Superpixel Tensor Microscope */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: cardBg,
          backdropFilter: 'blur(16px)',
          borderRadius: 20,
          border: `1.5px solid ${act === 0 ? accent : border}`,
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 14px 36px -14px rgba(15, 12, 28, 0.16)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', color: accent }}>
              {zh ? '离散张量显微镜 · δ = M ⊙ E' : 'TENSOR MICROSCOPE · δ = M ⊙ E'}
            </span>
            <h4 style={{ margin: '3px 0 0', fontSize: 16, fontWeight: 750 }}>
              {zh ? '对偶掩码 M⁻ / M⁺ 与存活支撑集' : 'Antithetic Masks M⁻ / M⁺ & Active Support'}
            </h4>
          </div>
          <div
            style={{
              padding: '6px 12px',
              borderRadius: 12,
              background: dark ? 'rgba(232, 121, 249, 0.14)' : 'rgba(126, 34, 206, 0.1)',
              fontFamily: 'ui-monospace, monospace',
              fontSize: 13.5,
              fontWeight: 750,
              color: accent,
            }}
          >
            ‖M‖₀ = {act === 0 ? 12 : pruneStep}
          </div>
        </div>

        {/* 6x6 Superpixel Grid Overlaid on Real Dog Patch */}
        <div
          style={{
            position: 'relative',
            borderRadius: 16,
            overflow: 'hidden',
            border: `1px solid ${border}`,
            aspectRatio: '1.36 / 1',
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
              opacity: dark ? 0.34 : 0.28,
              filter: 'saturate(0.85) contrast(1.05)',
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
              const isRanked = cell.rank >= 0;
              const survives = isRanked && cell.rank < pruneStep;
              const distToSweep = Math.abs(cell.c - sweepCol);
              const inSweep = act === 0 && distToSweep < 0.9;
              const chColor = cell.channel === 'R' ? '#be123c' : cell.channel === 'G' ? '#047857' : '#4338ca';

              return (
                <div
                  key={cell.idx}
                  style={{
                    borderRadius: 8,
                    border: survives
                      ? `2px solid ${act === 2 && cell.rank < 4 ? '#10b981' : accent}`
                      : inSweep && isRanked
                        ? `1.5px solid ${indigo}`
                        : `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(24,20,38,0.12)'}`,
                    background: survives
                      ? (dark ? 'rgba(168, 85, 247, 0.34)' : 'rgba(147, 51, 234, 0.22)')
                      : inSweep
                        ? (dark ? 'rgba(129, 140, 248, 0.22)' : 'rgba(99, 102, 241, 0.16)')
                        : (dark ? 'rgba(15, 14, 24, 0.42)' : 'rgba(255, 255, 255, 0.52)'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    transform: survives ? `scale(${act === 2 && cell.rank < 4 ? 1.05 : 1})` : 'scale(0.96)',
                    opacity: act === 2 && isRanked && !survives ? 0.28 : 1,
                  }}
                >
                  {survives && (
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        fontFamily: 'ui-monospace, monospace',
                        padding: '1px 5px',
                        borderRadius: 5,
                        background: chColor,
                        color: '#fff',
                      }}
                    >
                      {cell.channel}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Coupled ARM Variance Trace */}
        <div
          style={{
            borderRadius: 12,
            padding: '8px 12px',
            background: dark ? 'rgba(255,255,255,0.04)' : 'rgba(106,0,95,0.045)',
            border: `1px solid ${border}`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: muted, marginBottom: 2 }}>
            <span>{zh ? 'ARM 对偶差分梯度振荡 (F(M⁺)−F(M⁻))(u−½)' : 'ARM antithetic estimator (F(M⁺)−F(M⁻))(u−½)'}</span>
            <strong style={{ color: ink }}>{zh ? '零基线无偏收敛' : 'Zero-baseline unbiased'}</strong>
          </div>
          <ArmWaveCanvas frame={frame} dark={dark} />
        </div>
      </div>

      {/* RIGHT PANEL: Ranked Probabilities, Bounded RGB Equalizer & Binary Search Pruner */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: cardBg,
          backdropFilter: 'blur(16px)',
          borderRadius: 20,
          border: `1.5px solid ${act > 0 ? accent : border}`,
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 14px 36px -14px rgba(15, 12, 28, 0.16)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', color: indigo }}>
              {act === 0
                ? (zh ? '阶段 01 · 伯努利概率排序 p_j = σ(φ_j)' : 'ACT 01 · BERNOULLI LOGITS p_j = σ(φ_j)')
                : act === 1
                  ? (zh ? '阶段 02 · 有界连续幅度 E ∈ [−ε, +ε]' : 'ACT 02 · BOUNDED AMPLITUDES E ∈ [−ε, +ε]')
                  : (zh ? '阶段 03 · 对数前缀二分剪枝' : 'ACT 03 · LOGARITHMIC PREFIX PRUNING')}
            </span>
            <h4 style={{ margin: '3px 0 0', fontSize: 16, fontWeight: 750 }}>
              {zh ? '12 个候选通道的概率排序与幅度裁剪' : 'Ranked Candidate Channels & Prefix Halving'}
            </h4>
          </div>
          <span style={{ fontSize: 12, fontFamily: 'ui-monospace, monospace', color: marginScore > 0 ? (dark ? '#34d399' : '#065f46') : muted, fontWeight: 700 }}>
            {marginScore > 0
              ? (zh ? `已跨越决策边界 (+${marginScore.toFixed(2)})` : `Boundary crossed (+${marginScore.toFixed(2)})`)
              : (zh ? `分类间隔 ${marginScore.toFixed(2)}` : `Logit margin ${marginScore.toFixed(2)}`)}
          </span>
        </div>

        {/* 12 Ranked Channel Bars */}
        <div style={{ display: 'grid', gap: 9, margin: '8px 0' }}>
          {topChannels.map((ch, idx) => {
            const alive = idx < pruneStep;
            const prob = act === 0
              ? interpolate(frame, [0, 90], [0.45, ch.baseProb], { extrapolateRight: 'clamp' })
              : ch.baseProb;
            const signedAmp = ((idx % 2 === 0 ? 1 : -0.82) * (0.95 - idx * 0.05) * (act >= 1 ? ampSpring : 0.25));
            const barColor = idx < 4 ? (dark ? '#e879f9' : '#7e22ce') : indigo;

            return (
              <div
                key={ch.idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '86px 1fr 68px',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 11.5, fontFamily: 'ui-monospace, monospace', fontWeight: 650, whiteSpace: 'nowrap', color: alive ? ink : muted }}>
                  #{idx + 1} · {ch.channel}_{ch.idx}
                </span>
                <div
                  style={{
                    height: 15,
                    borderRadius: 6,
                    background: dark ? 'rgba(255,255,255,0.07)' : 'rgba(24,20,38,0.065)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {act === 1 ? (
                    <>
                      <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1.5, background: muted }} />
                      <div
                        style={{
                          position: 'absolute',
                          top: 2,
                          bottom: 2,
                          left: signedAmp >= 0 ? '50%' : `${50 + signedAmp * 46}%`,
                          width: `${Math.abs(signedAmp) * 46}%`,
                          borderRadius: 4,
                          background: signedAmp >= 0 ? accent : indigo,
                        }}
                      />
                    </>
                  ) : (
                    <div
                      style={{
                        width: `${prob * 100}%`,
                        height: '100%',
                        borderRadius: 6,
                        background: alive
                          ? `linear-gradient(90deg, ${indigo}, ${barColor})`
                          : 'rgba(148, 163, 184, 0.4)',
                      }}
                    />
                  )}
                </div>
                <span style={{ fontSize: 11.5, fontFamily: 'ui-monospace, monospace', textAlign: 'right', fontWeight: 650, color: alive ? ink : muted }}>
                  {act === 1 ? `${signedAmp >= 0 ? '+' : ''}${(signedAmp * 1).toFixed(2)}ε` : `p=${prob.toFixed(2)}`}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom Benchmark Comparison Strip */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 14,
            background: dark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(5, 150, 105, 0.08)',
            border: `1px solid ${dark ? 'rgba(52, 211, 153, 0.25)' : 'rgba(5, 150, 105, 0.2)'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12.5,
          }}
        >
          <span>
            {zh ? 'CIFAR-10 (100% 成功率) 平均改动通道数' : 'CIFAR-10 mean ℓ₀ at 100% attack success'}
          </span>
          <strong style={{ fontFamily: 'ui-monospace, monospace', color: dark ? '#34d399' : '#047857' }}>
            SASBO 3.95 vs. GreedyFool 12.29
          </strong>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function SasboDiagram() {
  const { dark, hasWebGL } = useCompositionAppearance();
  const { language } = useLanguage();
  const zh = language === 'zh';

  return (
    <RemotionStage
      id="mask-figure"
      eyebrow={{
        en: 'SASBO · Exact Binary Coordinate Gates & Continuous Amplitudes',
        zh: 'SASBO · 离散伯努利坐标掩码与有界幅度协同优化',
      }}
      captionLead={{
        en: 'Combinatorial ℓ₀ optimization without ℓ₁ convex relaxation.',
        zh: '无需 ℓ₁ 凸松弛的精确离散 ℓ₀ 组合优化。',
      }}
      captionBody={{
        en: 'Antithetic ARM draws update Bernoulli selection probabilities across full masks, continuous gradient steps sculpt bounded RGB amplitudes on active gates, and probability-ranked binary search prunes redundant channels down to minimal support.',
        zh: '对偶 ARM 抽样在完整二值掩码上无偏更新各通道选中概率，连续梯度步在激活位置上精细调整有界 RGB 幅度，最终经概率排序二分搜索剔除早期冗余坐标。',
      }}
      acts={ACTS}
      durationInFrames={300}
      fps={30}
      width={1120}
      height={580}
      defaultReducedFrame={275}
      component={SasboComposition}
      inputProps={{ dark, zh, hasWebGL }}
    />
  );
}
