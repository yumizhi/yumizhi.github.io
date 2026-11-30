'use client';

import { useEffect, useRef, useState } from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Play, RotateCcw } from 'lucide-react';
import { GrainGradient, NeuroNoise, SmokeRing } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { asset } from '@/lib/paths';
import { Localized, useLanguage } from '../language';
import { RemotionStage, type RemotionAct } from '../remotion-stage';
import './process.css';

const ACTS: readonly RemotionAct[] = [
  {
    id: 'denoise',
    frame: 0,
    endFrame: 89,
    label: { en: 'Coarse Layout (T→τ)', zh: '构图凝聚 (T→τ)' },
    summary: {
      en: 'Early reverse ODE steps resolve low-frequency global pose from an unmodified Gaussian seed z_T',
      zh: '前段逆向去噪在未篡改的高斯种子 z_T 上先行收敛低频空间拓扑与主体朝向',
    },
  },
  {
    id: 'inject',
    frame: 90,
    endFrame: 179,
    label: { en: 'Conjugate Ring (t=τ)', zh: '共轭频域注入 (t=τ)' },
    summary: {
      en: 'Step τ replaces the mid-frequency annulus with conjugate-symmetric W(ω) = W*(−ω) while keeping DC core (1−M)',
      zh: '第 τ 步在环形掩码 M 内写入共轭对称频谱 W(ω) = W*(−ω)，完整保留中心低频核 (1−M)',
    },
  },
  {
    id: 'orthogonal',
    frame: 180,
    endFrame: 269,
    label: { en: 'Orthogonal Guide (τ→0)', zh: '正交补空间引导 (τ→0)' },
    summary: {
      en: 'Projects out text-subspace component Π_Bt(Δwm) and throttles step weight by curvature factor exp(−κ_t)',
      zh: '实时消去文本切子空间投影 Π_Bt(Δwm)，并按局部流形曲率因子 exp(−κ_t) 调节引导步长',
    },
  },
  {
    id: 'invert',
    frame: 270,
    endFrame: 359,
    label: { en: 'Partial Inversion (0→τ)', zh: '空提示词部分反演 (0→τ)' },
    summary: {
      en: 'Null-prompt deterministic inversion traces x_0 back to step τ to evaluate masked spectral alignment',
      zh: '仅凭空提示词 ∅ 将生成图像沿确定性轨迹逆向反演回第 τ 步，在掩码环带内比对恢复频谱',
    },
  },
] as const;

type TideSceneProps = {
  dark: boolean;
  zh: boolean;
  hasWebGL: boolean;
};

function SpectrumCanvas({ frame, dark }: { frame: number; dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = 280;
    const H = 190;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const injectWeight = interpolate(frame, [65, 118], [0.15, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const scanPhase = frame >= 270 ? (frame - 270) / 90 : 0;
    const plum = dark ? '#d8a4ec' : '#6a005f';
    const ink = dark ? '#f4f4f6' : '#18181b';

    // Monochrome radial frequency lattice
    for (const r of [20, 40, 60, 80]) {
      ctx.strokeStyle = dark ? 'rgba(244, 244, 246, 0.13)' : 'rgba(24, 24, 27, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Restrained monochrome-plum annular band (r = 42..58)
    const grad = ctx.createRadialGradient(cx, cy, 28, cx, cy, 66);
    grad.addColorStop(0, 'rgba(106, 0, 95, 0)');
    grad.addColorStop(0.5, dark ? `rgba(216, 164, 236, ${0.34 * injectWeight})` : `rgba(106, 0, 95, ${0.24 * injectWeight})`);
    grad.addColorStop(1, 'rgba(106, 0, 95, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 66, 0, Math.PI * 2);
    ctx.fill();

    // Conjugate-symmetric modes (ω and −ω)
    const pairs = 8;
    for (let i = 0; i < pairs; i++) {
      const theta = (i / pairs) * Math.PI + frame * 0.014;
      const radius = 49;
      for (const sign of [1, -1]) {
        const px = cx + Math.cos(theta) * radius * sign;
        const py = cy + Math.sin(theta) * radius * sign;
        ctx.fillStyle = sign === 1 ? plum : ink;
        ctx.globalAlpha = (0.45 + 0.55 * Math.abs(Math.sin(i * 1.3 + frame * 0.05))) * injectWeight;
        ctx.beginPath();
        ctx.arc(px, py, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Center DC low-frequency core (1 - M)
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Partial inversion phase sweep arc
    if (scanPhase > 0) {
      const sweepAngle = scanPhase * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = plum;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 49, -Math.PI / 2, sweepAngle);
      ctx.stroke();
    }
  }, [frame, dark]);

  return (
    <canvas
      ref={ref}
      width={280}
      height={190}
      className="apple-visual-canvas"
      style={{ width: '100%', height: '100%', display: 'block', position: 'relative', zIndex: 2 }}
      aria-label="2D Fourier ring spectrum"
    />
  );
}

function TideComposition({ dark, zh, hasWebGL }: TideSceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isInverting = frame >= 270;
  const denoiseProg = interpolate(frame, [0, 88], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const injectSpring = spring({
    frame: Math.max(0, frame - 90),
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const guideProg = interpolate(frame, [180, 265], [0, 1], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const invertProg = interpolate(frame, [270, 350], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Strict Monochrome + Restrained NJU Plum Palette
  const surfaceCard = dark ? 'rgba(24, 23, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  const cardBorder = dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(24, 20, 34, 0.1)';
  const ink = dark ? '#f4f4f6' : '#18181b';
  const subInk = dark ? '#a1a1aa' : '#52525b';
  const faintInk = dark ? 'rgba(244, 244, 246, 0.22)' : 'rgba(24, 24, 27, 0.2)';
  const plum = dark ? '#d8a4ec' : '#6a005f';
  const plumSoft = dark ? 'rgba(216, 164, 236, 0.14)' : 'rgba(106, 0, 95, 0.08)';

  return (
    <AbsoluteFill
      style={{
        fontFamily: '"Inter Variable", "Noto Sans SC Variable", system-ui, sans-serif',
        color: ink,
        background: dark ? '#131218' : '#f8f7fa',
        overflow: 'hidden',
        padding: '26px 30px',
        display: 'grid',
        gridTemplateRows: '246px 1fr',
        gap: 20,
      }}
    >
      {hasWebGL && (
        <div style={{ position: 'absolute', inset: 0, opacity: dark ? 0.22 : 0.28, pointerEvents: 'none' }}>
          <GrainGradient
            style={{ width: '100%', height: '100%' }}
            colorBack={dark ? '#131218' : '#f8f7fa'}
            colors={dark ? ['#2b1933', '#1c1b24', '#23162b', '#16151c'] : ['#f1eaf5', '#efedf4', '#f5eff8', '#eceaf0']}
            softness={0.88}
            intensity={0.28}
            noise={0.09}
            speed={0}
            frame={frame * 0.45}
          />
        </div>
      )}

      {/* TOP PIPELINE: 3 Pure Conceptual Latent/Spectral Stages */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: '1fr 44px 1.08fr 44px 1fr',
          alignItems: 'stretch',
        }}
      >
        {/* STAGE 1: z_T -> z_tau Coarse Topology Formation */}
        <div
          style={{
            background: surfaceCard,
            borderRadius: 16,
            border: `1.5px solid ${frame < 90 ? plum : cardBorder}`,
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.05em', color: frame < 90 ? plum : subInk }}>
              {zh ? '阶段 01 · 粗构图形成' : 'STAGE 01 · COARSE TOPOLOGY'}
            </span>
            <code style={{ fontSize: 11.5, fontWeight: 650, color: ink }}>T → τ</code>
          </div>

          <div style={{ position: 'relative', height: 148, borderRadius: 11, overflow: 'hidden', border: `1px solid ${cardBorder}` }}>
            <img
              src={asset('/images/tide-paper/clean-car.webp')}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: `blur(${interpolate(denoiseProg, [0, 1], [13, 1.5])}px) grayscale(${interpolate(denoiseProg, [0, 1], [0.5, 0.08])})`,
                transform: `scale(${interpolate(denoiseProg, [0, 1], [1.08, 1.01])})`,
              }}
            />
            {hasWebGL && (
              <div style={{ position: 'absolute', inset: 0, opacity: interpolate(denoiseProg, [0, 1], [0.68, 0.14]), mixBlendMode: 'screen' }}>
                <NeuroNoise
                  style={{ width: '100%', height: '100%' }}
                  colorFront="#f4f4f6"
                  colorMid="#a882b8"
                  colorBack="#18181b"
                  brightness={0.06}
                  contrast={0.28}
                  speed={0}
                  frame={frame * 1.1}
                />
              </div>
            )}
            <div style={{
              position: 'absolute',
              left: 10,
              bottom: 8,
              padding: '3px 9px',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 600,
              background: 'rgba(20, 19, 26, 0.82)',
              color: '#f4f4f6',
            }}>
              {zh ? '低频空间方位先行凝聚' : 'Low-frequency pose crystallizes'}
            </div>
          </div>

          <div style={{ fontSize: 12, color: subInk, display: 'flex', justifyContent: 'space-between' }}>
            <span>{zh ? '不干预起始高斯分布' : 'Unmodified initial seed'}</span>
            <strong style={{ color: ink }}>z_T → z_τ</strong>
          </div>
        </div>

        {/* CONNECTOR 1 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="44" height="40" viewBox="0 0 44 40" aria-hidden="true">
            <line x1="4" y1="20" x2="38" y2="20" stroke={frame >= 75 ? plum : faintInk} strokeWidth="2" strokeLinecap="round" />
            <path d="M32 14 L40 20 L32 26" fill="none" stroke={frame >= 75 ? plum : subInk} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <text x="22" y="11" textAnchor="middle" fontSize="10" fontWeight="650" fill={subInk}>ℱ</text>
          </svg>
        </div>

        {/* STAGE 2: 2D Conjugate Fourier Ring */}
        <div
          style={{
            background: surfaceCard,
            borderRadius: 16,
            border: `1.5px solid ${(frame >= 90 && frame < 180) || isInverting ? plum : cardBorder}`,
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.05em', color: (frame >= 90 && frame < 180) || isInverting ? plum : subInk }}>
              {zh ? '阶段 02 · 共轭频域环带' : 'STAGE 02 · CONJUGATE RING'}
            </span>
            <code style={{ fontSize: 11, fontWeight: 650, color: plum }}>
              (1−M)⊙Z_τ + M⊙W
            </code>
          </div>

          <div
            style={{
              position: 'relative',
              height: 148,
              borderRadius: 11,
              overflow: 'hidden',
              background: dark ? '#121118' : '#f4f2f7',
              border: `1px solid ${cardBorder}`,
              transform: `scale(${0.985 + 0.015 * injectSpring})`,
            }}
          >
            {hasWebGL && (
              <div style={{ position: 'absolute', inset: 0, opacity: dark ? 0.45 : 0.34 }}>
                <SmokeRing
                  style={{ width: '100%', height: '100%' }}
                  colorBack={dark ? '#121118' : '#f4f2f7'}
                  colors={dark ? ['#d8a4ec', '#71717a'] : ['#6a005f', '#71717a']}
                  radius={0.31}
                  thickness={0.42}
                  noiseScale={2.2}
                  speed={0}
                  frame={frame * 0.75}
                />
              </div>
            )}
            <SpectrumCanvas frame={frame} dark={dark} />
            <div style={{
              position: 'absolute',
              right: 10,
              bottom: 8,
              zIndex: 3,
              padding: '3px 9px',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 600,
              background: 'rgba(20, 19, 26, 0.82)',
              color: '#f4f4f6',
            }}>
              {isInverting
                ? (zh ? '掩码环带频谱对齐核验' : 'Masked ring alignment')
                : (zh ? '共轭对称 W(ω) = W*(−ω)' : 'Conjugate W(ω) = W*(−ω)')}
            </div>
          </div>

          <div style={{ fontSize: 12, color: subInk, display: 'flex', justifyContent: 'space-between' }}>
            <span>{zh ? '低频核保留全局构图' : 'DC core preserves pose'}</span>
            <strong style={{ color: plum }}>ℱ⁻¹ → z̃_τ</strong>
          </div>
        </div>

        {/* CONNECTOR 2 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="44" height="40" viewBox="0 0 44 40" aria-hidden="true">
            <line x1="4" y1="20" x2="38" y2="20" stroke={frame >= 180 ? plum : faintInk} strokeWidth="2" strokeLinecap="round" />
            {isInverting ? (
              <path d="M12 14 L4 20 L12 26" fill="none" stroke={plum} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M32 14 L40 20 L32 26" fill="none" stroke={frame >= 180 ? plum : subInk} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="22" y="11" textAnchor="middle" fontSize="10" fontWeight="650" fill={isInverting ? plum : subInk}>
              {isInverting ? 'ℐ_τ(∅)' : 'Π_Bt^⊥'}
            </text>
          </svg>
        </div>

        {/* STAGE 3: Guided Output & Null-Prompt Partial Inversion */}
        <div
          style={{
            background: surfaceCard,
            borderRadius: 16,
            border: `1.5px solid ${frame >= 180 ? plum : cardBorder}`,
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.05em', color: frame >= 180 ? plum : subInk }}>
              {isInverting
                ? (zh ? '阶段 04 · 空提示词反演' : 'STAGE 04 · NULL-PROMPT INVERT')
                : (zh ? '阶段 03 · 正交引导成图' : 'STAGE 03 · GUIDED ENDPOINT')}
            </span>
            <code style={{ fontSize: 11.5, fontWeight: 650, color: ink }}>
              {isInverting ? '0 → τ (∅)' : 'τ → 0'}
            </code>
          </div>

          <div style={{ position: 'relative', height: 148, borderRadius: 11, overflow: 'hidden', border: `1px solid ${cardBorder}` }}>
            <img
              src={asset('/images/tide-paper/tide-car.webp')}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: frame < 180 ? 'blur(3px) opacity(0.88)' : 'none',
              }}
            />
            {isInverting && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${(1 - invertProg) * 88}%`,
                  height: 22,
                  background: `linear-gradient(180deg, transparent 0%, ${plumSoft} 50%, transparent 100%)`,
                  borderTop: `1.5px solid ${plum}`,
                }}
              />
            )}
            <div style={{
              position: 'absolute',
              left: 10,
              bottom: 8,
              padding: '3px 9px',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 600,
              background: 'rgba(20, 19, 26, 0.82)',
              color: '#f4f4f6',
            }}>
              {isInverting
                ? (zh ? '无需原提示词逆向回溯 ẑ_τ' : 'Prompt-free inversion to ẑ_τ')
                : (zh ? '主体姿态与无水印轨迹保持一致' : 'Matches clean trajectory pose')}
            </div>
          </div>

          <div style={{ fontSize: 12, color: subInk, display: 'flex', justifyContent: 'space-between' }}>
            <span>{zh ? '语义与水印正交解耦' : 'Orthogonal semantic decoupling'}</span>
            <strong style={{ color: ink }}>x_0 ⇄ ẑ_τ</strong>
          </div>
        </div>
      </div>

      {/* BOTTOM STAGE: Pure Geometric Subspace Decomposition + Tangent Curvature Phase Geometry */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: '1.45fr 1fr',
          gap: 20,
          alignItems: 'stretch',
        }}
      >
        {/* Left: Isometric Orthogonal Subspace Projection Visual (Strictly Monochrome + Plum) */}
        <div
          style={{
            background: surfaceCard,
            borderRadius: 16,
            border: `1px solid ${cardBorder}`,
            padding: '16px 20px',
            display: 'grid',
            gridTemplateRows: 'auto 1fr',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ fontSize: 14, fontWeight: 700 }}>
              {zh ? '近期文本切子空间正交分解 (Π_Bt^⊥ Δ_t^wm)' : 'Orthogonal Subspace Projection (Π_Bt^⊥ Δ_t^wm)'}
            </strong>
            <span style={{ fontSize: 12, color: subInk }}>
              {zh ? '消除一阶语义方向干涉' : 'Eliminates first-order semantic conflict'}
            </span>
          </div>

          <svg viewBox="0 0 600 235" style={{ width: '100%', height: '100%', overflow: 'visible' }} aria-hidden="true">
            {/* Isometric Text-Guidance Subspace Plane B_t */}
            <polygon
              points="54,176 238,108 552,134 368,204"
              fill={plumSoft}
              stroke={cardBorder}
              strokeWidth="1.5"
            />
            <line x1="146" y1="142" x2="460" y2="168" stroke={faintInk} strokeWidth="1" />
            <line x1="295" y1="121" x2="180" y2="190" stroke={faintInk} strokeWidth="1" />
            <line x1="418" y1="128" x2="300" y2="196" stroke={faintInk} strokeWidth="1" />

            <text x="86" y="196" fontSize="11.5" fontWeight="600" fill={subInk}>
              {zh ? '近期文本残差张成切空间 B_t = span{Δ_k^txt}' : 'Local text-residual tangent plane B_t = span{Δ_k^txt}'}
            </text>

            {(() => {
              const ox = 236;
              const oy = 158;
              const sway = Math.sin(frame * 0.05) * 9;
              const txtX = ox + 176;
              const txtY = oy - 12 + sway * 0.35;
              const projX = ox + 100;
              const projY = oy - 7 + sway * 0.2;
              const orthLift = 94 + 8 * Math.cos(frame * 0.055);
              const orthX = ox;
              const orthY = oy - orthLift;
              const rawX = projX;
              const rawY = projY - orthLift;
              const cancelFade = frame >= 180 ? interpolate(guideProg, [0, 0.5], [0.7, 0.25], { extrapolateRight: 'clamp' }) : 0.65;

              return (
                <g>
                  {/* Text guidance vector Delta^txt (Primary Graphite Ink) */}
                  <line x1={ox} y1={oy} x2={txtX} y2={txtY} stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
                  <polygon points={`${txtX + 7},${txtY} ${txtX - 5},${txtY - 4.5} ${txtX - 4},${txtY + 4.5}`} fill={ink} />
                  <text x={txtX + 12} y={txtY + 4} fontSize="12" fontWeight="680" fill={ink}>
                    {zh ? '文本引导方向 Δ_t^txt' : 'Text direction Δ_t^txt'}
                  </text>

                  {/* Subtracted parallel projection Pi_Bt(Delta^wm) (Muted Dashed Graphite) */}
                  <line
                    x1={ox}
                    y1={oy}
                    x2={projX}
                    y2={projY}
                    stroke={subInk}
                    strokeOpacity={cancelFade}
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                  />
                  <text x={projX + 8} y={projY + 17} fontSize="11" fontWeight="600" fill={subInk}>
                    {zh ? '平行冲突分量 Π_Bt(Δ^wm) → 减去' : 'Parallel conflict Π_Bt(Δ^wm) → subtracted'}
                  </text>

                  {/* Parallelogram drop lines */}
                  <line x1={rawX} y1={rawY} x2={projX} y2={projY} stroke={faintInk} strokeDasharray="3 3" />
                  <line x1={rawX} y1={rawY} x2={orthX} y2={orthY} stroke={faintInk} strokeDasharray="3 3" />

                  {/* Raw unprojected watermark residual */}
                  <line x1={ox} y1={oy} x2={rawX} y2={rawY} stroke={subInk} strokeOpacity="0.55" strokeWidth="1.8" />
                  <circle cx={rawX} cy={rawY} r="3.5" fill={subInk} />
                  <text x={rawX + 10} y={rawY + 4} fontSize="11.5" fontWeight="580" fill={subInk}>
                    {zh ? '原始水印残差 Δ_t^wm' : 'Raw residual Δ_t^wm'}
                  </text>

                  {/* Right-angle marker */}
                  <polyline
                    points={`${ox},${oy - 14} ${ox + 14},${oy - 15} ${ox + 14},${oy - 1}`}
                    fill="none"
                    stroke={plum}
                    strokeWidth="1.6"
                  />

                  {/* Pure Orthogonal Watermark Vector Delta_perp^wm (NJU Plum Accent) */}
                  <line x1={ox} y1={oy} x2={orthX} y2={orthY} stroke={plum} strokeWidth="3.4" strokeLinecap="round" />
                  <polygon points={`${orthX},${orthY - 8} ${orthX - 5.5},${orthY + 4} ${orthX + 5.5},${orthY + 4}`} fill={plum} />
                  <circle cx={orthX} cy={orthY} r="10" fill={plum} opacity="0.14" />
                  <text x={orthX - 12} y={orthY - 12} textAnchor="end" fontSize="12.5" fontWeight="720" fill={plum}>
                    {zh ? '正交保留分量 Δ_t,null^wm' : 'Orthogonal Δ_t,null^wm'}
                  </text>

                  <circle cx={ox} cy={oy} r="5" fill={ink} />
                </g>
              );
            })()}
          </svg>
        </div>

        {/* Right: Pure Manifold Curvature & Tangent Validity Diagram (Zero Numeric Gauges) */}
        <div
          style={{
            background: surfaceCard,
            borderRadius: 16,
            border: `1px solid ${cardBorder}`,
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 14, fontWeight: 700 }}>
                {zh ? '流形曲率与切空间有效半径' : 'Manifold Curvature & Tangent Radius'}
              </strong>
              <code style={{ fontSize: 11, color: plum, fontWeight: 680 }}>
                η_t ∝ (1−c_t)e^(−κ_t)
              </code>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 11.8, color: subInk, lineHeight: 1.45 }}>
              {zh
                ? '轨迹急转弯处（κ_t 增大）切平面近似半径收缩，指数衰减自动收紧正交步长'
                : 'High trajectory curvature κ_t shrinks the valid linear tangent radius, damping step size'}
            </p>
          </div>

          <svg viewBox="0 0 360 150" style={{ width: '100%', height: 142, overflow: 'visible' }} aria-hidden="true">
            {/* Curved prompt manifold trajectory */}
            <path
              d="M 24 122 C 95 118, 135 34, 210 38 C 272 42, 305 88, 338 86"
              fill="none"
              stroke={ink}
              strokeWidth="2.2"
            />
            {/* Tangent line at high-curvature turn */}
            <line x1="122" y1="54" x2="236" y2="24" stroke={subInk} strokeWidth="1.4" strokeDasharray="4 4" />
            {/* Moving trajectory cursor along manifold */}
            {(() => {
              const u = (frame % 180) / 180;
              const cx = interpolate(u, [0, 0.5, 1], [52, 178, 312]);
              const cy = interpolate(u, [0, 0.5, 1], [114, 39, 82]);
              const radius = interpolate(Math.abs(u - 0.5), [0, 0.5], [14, 28]);
              return (
                <g>
                  <circle cx={cx} cy={cy} r={radius} fill={plumSoft} stroke={plum} strokeWidth="1.4" strokeDasharray="3 3" />
                  <circle cx={cx} cy={cy} r="4.5" fill={plum} />
                </g>
              );
            })()}
            <text x="178" y="16" textAnchor="middle" fontSize="10.5" fontWeight="620" fill={plum}>
              {zh ? '曲率峰值处收束切空间步长半径' : 'Damped radius at curvature peak κ_t'}
            </text>
            <text x="180" y="143" textAnchor="middle" fontSize="9.8" fill={subInk}>
              {zh ? '实线：非线性文本流形轨迹 · 虚圆：局部正交信任域' : 'Solid: nonlinear manifold · Circle: local orthogonal trust region'}
            </text>
          </svg>

          <div
            style={{
              padding: '8px 12px',
              borderRadius: 10,
              background: plumSoft,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 11.8,
            }}
          >
            <span style={{ color: subInk }}>{zh ? '总引导守恒约束' : 'Conservation invariant'}</span>
            <strong style={{ fontFamily: 'ui-monospace, monospace', color: ink }}>
              g_t^txt + g_t^wm = s
            </strong>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function TideProcess() {
  const [readback, setReadback] = useState(false);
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
      id="trajectory-figure"
      stageId="timing-study"
      className="tide-process"
      stageClassName="tide-field"
      stageData={{ 'data-direction': readback ? 'read' : 'generate' }}
      eyebrow={{
        en: 'TIDE · Mid-Trajectory Spectral Injection & Orthogonal Subspace Dynamics',
        zh: 'TIDE · 中段频域环带注入与正交切子空间引导动力学',
      }}
      captionLead={{
        en: 'Decoupling watermark survival from semantic composition.',
        zh: '在潜空间动力学层面解耦频谱留存与语义构图。',
      }}
      captionBody={{
        en: 'Early denoising resolves global pose from an untouched seed; step τ embeds a conjugate-symmetric Fourier ring, remaining steps project out text-subspace conflicts via Π⊥ within a curvature-damped trust region, and null-prompt partial inversion recovers the ring at step τ.',
        zh: '前段去噪在未扰动种子上确立低频空间构图；第 τ 步注入共轭对称傅里叶环带后，后续步通过正交投影 Π⊥ 剥离文本切空间冲突并随流形曲率收放信任域半径，核验时仅凭空提示词部分反演即可回到第 τ 步检验频谱。',
      }}
      acts={ACTS}
      durationInFrames={360}
      fps={30}
      width={1120}
      height={600}
      inFrame={readback ? 270 : null}
      outFrame={readback ? 359 : null}
      defaultReducedFrame={215}
      component={TideComposition}
      inputProps={{ dark, zh, hasWebGL }}
      extraControls={({ seekTo, resume }) => (
        <>
          <button
            type="button"
            className="apple-visual-btn"
            data-active={!readback}
            onClick={() => {
              setReadback(false);
              seekTo(0);
              resume();
            }}
          >
            <Play size={13} aria-hidden="true" />
            <span><Localized en="Generate" zh="生成" /></span>
          </button>
          <button
            type="button"
            className="apple-visual-btn"
            data-active={readback}
            onClick={() => {
              setReadback(true);
              seekTo(272);
              resume();
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span><Localized en="Read back" zh="反演" /></span>
          </button>
        </>
      )}
    />
  );
}
