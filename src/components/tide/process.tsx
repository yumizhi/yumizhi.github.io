'use client';

import { useEffect, useRef, useState } from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Play, RotateCcw } from 'lucide-react';
import { GrainGradient, NeuroNoise, SmokeRing } from '@paper-design/shaders-react';
import { asset } from '@/lib/paths';
import { Localized, useLanguage } from '../language';
import { RemotionStage, useCompositionAppearance, type RemotionAct } from '../remotion-stage';
import './process.css';

const ACTS: readonly RemotionAct[] = [
  {
    id: 'denoise',
    frame: 0,
    endFrame: 89,
    label: { en: 'Coarse Layout (T→τ)', zh: '构图收敛 (T→τ)' },
    summary: {
      en: 'Early denoising (t = 50 → 35) locks in global pose and scene geometry before marking',
      zh: '前段去噪 (t = 50 → 35) 先行收敛全局空间姿态与场景构图，不篡改初始噪声',
    },
  },
  {
    id: 'inject',
    frame: 90,
    endFrame: 179,
    label: { en: 'Fourier Ring (t=τ)', zh: '频域环注入 (t=τ)' },
    summary: {
      en: 'Step τ injects conjugate-symmetric Fourier ring M ⊙ W into mid-frequency latent bands',
      zh: '第 τ 步在潜变量中频环带写入共轭对称傅里叶水印 M ⊙ W，保留低频主体轮廓',
    },
  },
  {
    id: 'orthogonal',
    frame: 180,
    endFrame: 269,
    label: { en: 'Orthogonal Guide (τ→0)', zh: '正交子空间引导 (τ→0)' },
    summary: {
      en: 'Projects out text-subspace conflict Π(Δwm) and scales orthogonal guidance Δ⊥ by budget ηt',
      zh: '实时消去文本子空间冲突分量 Π(Δwm)，按曲率预算 ηt 施加正交水印引导 Δ⊥',
    },
  },
  {
    id: 'invert',
    frame: 270,
    endFrame: 359,
    label: { en: 'Partial Inversion (0→τ)', zh: '空提示词反演 (0→τ)' },
    summary: {
      en: 'Null-prompt DDIM inversion sweeps x0 back to step τ and matches spectral ring distance Dwm',
      zh: '仅凭空提示词 ∅ 将生成图像部分反演回第 τ 步，核验掩码环带频谱距离 Dwm < τ1%',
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
    const injectWeight = interpolate(frame, [65, 118], [0.12, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const scanPhase = frame >= 270 ? (frame - 270) / 90 : 0;

    // Radial spectral grid
    for (const r of [20, 40, 62, 82]) {
      ctx.strokeStyle = dark ? 'rgba(226, 214, 248, 0.14)' : 'rgba(90, 52, 122, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Glowing 2D Fourier watermark ring annulus (r = 42..58)
    const grad = ctx.createRadialGradient(cx, cy, 26, cx, cy, 68);
    grad.addColorStop(0, 'rgba(139, 92, 246, 0)');
    grad.addColorStop(0.45, dark ? `rgba(192, 132, 252, ${0.46 * injectWeight})` : `rgba(126, 34, 206, ${0.36 * injectWeight})`);
    grad.addColorStop(0.7, dark ? `rgba(232, 121, 249, ${0.58 * injectWeight})` : `rgba(106, 0, 95, ${0.46 * injectWeight})`);
    grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.fill();

    // Conjugate-symmetric harmonic modes (k and -k)
    const modes = 16;
    for (let i = 0; i < modes; i++) {
      const baseAngle = (i / modes) * Math.PI * 2 + frame * 0.018;
      const radius = 49 + 3.5 * Math.sin(i * 2.4 + frame * 0.08);
      const px = cx + Math.cos(baseAngle) * radius;
      const py = cy + Math.sin(baseAngle) * radius;
      const alpha = (0.35 + 0.65 * Math.abs(Math.sin(i * 1.5 + frame * 0.06))) * injectWeight;
      ctx.fillStyle = i % 2 === 0
        ? (dark ? `rgba(240, 171, 252, ${alpha})` : `rgba(106, 0, 95, ${alpha})`)
        : (dark ? `rgba(129, 140, 248, ${alpha})` : `rgba(79, 70, 229, ${alpha})`);
      ctx.beginPath();
      ctx.arc(px, py, i % 4 === 0 ? 3.4 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center DC semantic core (1 - M)
    ctx.fillStyle = dark ? 'rgba(248, 250, 252, 0.85)' : 'rgba(30, 27, 46, 0.82)';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();

    // Inversion verification sweep
    if (scanPhase > 0) {
      const sweepAngle = scanPhase * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = dark ? '#34d399' : '#059669';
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

  const stepReadout = frame < 90
    ? Math.round(interpolate(frame, [0, 89], [50, 35]))
    : frame < 180
      ? 35
      : frame < 270
        ? Math.round(interpolate(frame, [180, 269], [34, 0]))
        : Math.round(interpolate(frame, [270, 355], [0, 35]));

  // Dynamic telemetry values
  const conflictPct = frame < 180 ? 44 : Math.round(26 + 18 * Math.sin(frame * 0.09));
  const curvatureVal = frame < 180 ? 0.14 : +(0.09 + 0.08 * Math.abs(Math.cos(frame * 0.07))).toFixed(2);
  const budgetEta = frame < 90 ? 0 : +(0.58 + 0.18 * Math.sin(frame * 0.08)).toFixed(2);
  const distWm = isInverting
    ? interpolate(invertProg, [0, 1], [0.64, 0.18]).toFixed(2)
    : frame >= 90
      ? '0.19'
      : '0.68';

  const surfaceCard = dark ? 'rgba(22, 20, 32, 0.78)' : 'rgba(255, 255, 255, 0.84)';
  const cardBorder = dark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(106, 0, 95, 0.12)';
  const ink = dark ? '#f8fafc' : '#181523';
  const subInk = dark ? 'rgba(226, 232, 240, 0.72)' : 'rgba(55, 48, 74, 0.74)';
  const accent = dark ? '#e879f9' : '#7e22ce';
  const indigo = dark ? '#818cf8' : '#4f46e5';

  const verifyInk = dark ? '#34d399' : '#065f46';

  // Beam highlight positions
  const beam1 = interpolate(frame, [20, 95], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const beam2 = interpolate(frame, [155, 235], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        fontFamily: '"Inter Variable", "Noto Sans SC Variable", system-ui, sans-serif',
        color: ink,
        background: dark
          ? 'radial-gradient(circle at 22% 18%, #2a183b 0%, #13111c 56%, #0d0c14 100%)'
          : 'radial-gradient(circle at 22% 18%, #f5ecfb 0%, #f8f7fc 55%, #f2eff8 100%)',
        overflow: 'hidden',
        padding: '26px 30px',
        display: 'grid',
        gridTemplateRows: '246px 1fr',
        gap: 20,
      }}
    >
      {hasWebGL && (
        <div style={{ position: 'absolute', inset: 0, opacity: dark ? 0.34 : 0.42, pointerEvents: 'none' }}>
          <GrainGradient
            style={{ width: '100%', height: '100%' }}
            colorBack={dark ? '#0f0d17' : '#faf8fd'}
            colors={dark ? ['#581c87', '#312e81', '#86198f', '#1e1b4b'] : ['#e9d5ff', '#ddd6fe', '#fae8ff', '#ede9fe']}
            softness={0.78}
            intensity={0.38}
            noise={0.14}
            speed={0}
            frame={frame * 0.6}
          />
        </div>
      )}

      {/* TOP PIPELINE: 3 Synchronized Latent/Spectral Cards + Luminous Gradient Connectors */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: '1fr 48px 1.08fr 48px 1fr',
          alignItems: 'stretch',
        }}
      >
        {/* CARD 1: z_T -> z_tau Coarse Latent Formation */}
        <div
          style={{
            background: surfaceCard,
            backdropFilter: 'blur(16px)',
            borderRadius: 18,
            border: `1.5px solid ${frame < 90 ? accent : cardBorder}`,
            boxShadow: frame < 90
              ? `0 12px 32px -10px ${dark ? 'rgba(217,70,239,0.34)' : 'rgba(126,34,206,0.2)'}`
              : '0 8px 24px -12px rgba(15, 12, 28, 0.12)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: frame < 90 ? accent : subInk }}>
              {zh ? '阶段 01 · 潜变量构图' : 'STAGE 01 · COARSE LATENT'}
            </span>
            <span style={{ fontSize: 12, fontFamily: 'ui-monospace, monospace', fontWeight: 650, padding: '2px 8px', borderRadius: 999, background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(106,0,95,0.08)' }}>
              t = {frame < 90 ? stepReadout : '50 → 35'}
            </span>
          </div>

          <div style={{ position: 'relative', height: 148, borderRadius: 12, overflow: 'hidden', border: `1px solid ${cardBorder}` }}>
            <img
              src={asset('/images/tide-paper/clean-car.webp')}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: `blur(${interpolate(denoiseProg, [0, 1], [14, 1.5])}px) saturate(${interpolate(denoiseProg, [0, 1], [0.4, 0.92])})`,
                transform: `scale(${interpolate(denoiseProg, [0, 1], [1.1, 1.01])})`,
              }}
            />
            {hasWebGL && (
              <div style={{ position: 'absolute', inset: 0, opacity: interpolate(denoiseProg, [0, 1], [0.76, 0.16]), mixBlendMode: 'screen' }}>
                <NeuroNoise
                  style={{ width: '100%', height: '100%' }}
                  colorFront="#f5d0fe"
                  colorMid="#818cf8"
                  colorBack="#1e1b4b"
                  brightness={0.08}
                  contrast={0.34}
                  speed={0}
                  frame={frame * 1.4}
                />
              </div>
            )}
            <div style={{
              position: 'absolute',
              left: 10,
              bottom: 8,
              padding: '3px 9px',
              borderRadius: 8,
              fontSize: 11.5,
              fontWeight: 600,
              background: 'rgba(15, 13, 24, 0.76)',
              color: '#f8fafc',
            }}>
              {zh ? `结构锁定度 ${Math.round(28 + denoiseProg * 72)}%` : `Pose lock ${Math.round(28 + denoiseProg * 72)}%`}
            </div>
          </div>

          <div style={{ fontSize: 12.5, color: subInk, display: 'flex', justifyContent: 'space-between' }}>
            <span>{zh ? '保留原始高斯种子 z_T' : 'Untouched Gaussian seed z_T'}</span>
            <strong style={{ color: ink }}>z_τ</strong>
          </div>
        </div>

        {/* CONNECTOR 1 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <svg width="48" height="44" viewBox="0 0 48 44" aria-hidden="true">
            <defs>
              <linearGradient id="tide-beam-1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={indigo} stopOpacity="0.2" />
                <stop offset={`${beam1}%`} stopColor={accent} stopOpacity="1" />
                <stop offset="100%" stopColor={indigo} stopOpacity="0.2" />
              </linearGradient>
            </defs>
            <line x1="2" y1="22" x2="42" y2="22" stroke="url(#tide-beam-1)" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M36 16 L44 22 L36 28" fill="none" stroke={beam1 > 50 ? accent : subInk} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <text x="24" y="12" textAnchor="middle" fontSize="10" fontWeight="700" fill={subInk}>FFT</text>
          </svg>
        </div>

        {/* CARD 2: 2D Fourier Spectral Ring Lens (GPU SmokeRing + Live Spectrum Canvas) */}
        <div
          style={{
            background: surfaceCard,
            backdropFilter: 'blur(16px)',
            borderRadius: 18,
            border: `1.5px solid ${(frame >= 90 && frame < 180) || isInverting ? accent : cardBorder}`,
            boxShadow: (frame >= 90 && frame < 180) || isInverting
              ? `0 14px 34px -10px ${dark ? 'rgba(217,70,239,0.4)' : 'rgba(126,34,206,0.24)'}`
              : '0 8px 24px -12px rgba(15, 12, 28, 0.12)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: frame >= 90 && frame < 180 ? accent : subInk }}>
              {zh ? '阶段 02 · 共轭频域水印环' : 'STAGE 02 · FOURIER RING M⊙W'}
            </span>
            <span style={{ fontSize: 11.5, fontFamily: 'ui-monospace, monospace', fontWeight: 650, color: accent }}>
              (1−M)⊙Z_τ + M⊙W
            </span>
          </div>

          <div
            style={{
              position: 'relative',
              height: 148,
              borderRadius: 12,
              overflow: 'hidden',
              background: dark ? '#110e1c' : '#f5f0fb',
              border: `1px solid ${cardBorder}`,
              transform: `scale(${0.98 + 0.02 * injectSpring})`,
            }}
          >
            {hasWebGL && (
              <div style={{ position: 'absolute', inset: 0, opacity: dark ? 0.62 : 0.45 }}>
                <SmokeRing
                  style={{ width: '100%', height: '100%' }}
                  colorBack={dark ? '#110e1c' : '#f5f0fb'}
                  colors={dark ? ['#e879f9', '#818cf8'] : ['#9333ea', '#6366f1']}
                  radius={0.31}
                  thickness={0.44}
                  noiseScale={2.4}
                  speed={0}
                  frame={frame * 0.9}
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
              borderRadius: 8,
              fontSize: 11,
              fontWeight: 650,
              background: isInverting
                ? (dark ? 'rgba(6, 95, 70, 0.88)' : 'rgba(6, 95, 70, 0.95)')
                : 'rgba(15, 13, 24, 0.76)',
              color: '#ffffff',
            }}>
              {isInverting
                ? (zh ? `频谱距离 D_wm = ${distWm} ✓` : `Match D_wm = ${distWm} ✓`)
                : (zh ? '共轭对称 W(ω)=W*(−ω)' : 'Conjugate W(ω)=W*(−ω)')}
            </div>
          </div>

          <div style={{ fontSize: 12.5, color: subInk, display: 'flex', justifyContent: 'space-between' }}>
            <span>{zh ? '低频核心锁定主体布局' : 'DC core preserves layout'}</span>
            <strong style={{ color: accent }}>IFFT → z̃_τ</strong>
          </div>
        </div>

        {/* CONNECTOR 2 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="48" height="44" viewBox="0 0 48 44" aria-hidden="true">
            <defs>
              <linearGradient id="tide-beam-2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
                <stop offset={`${isInverting ? 100 - invertProg * 100 : beam2}%`} stopColor={isInverting ? '#10b981' : accent} stopOpacity="1" />
                <stop offset="100%" stopColor={indigo} stopOpacity="0.22" />
              </linearGradient>
            </defs>
            <line x1="4" y1="22" x2="44" y2="22" stroke="url(#tide-beam-2)" strokeWidth="2.8" strokeLinecap="round" />
            {isInverting ? (
              <path d="M12 16 L4 22 L12 28" fill="none" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M36 16 L44 22 L36 28" fill="none" stroke={beam2 > 40 ? accent : subInk} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            )}
            <text x="24" y="12" textAnchor="middle" fontSize="10" fontWeight="700" fill={isInverting ? verifyInk : subInk}>
              {isInverting ? 'DDIM⁻¹' : 'Π⊥'}
            </text>
          </svg>
        </div>

        {/* CARD 3: Guided Output x_0 & Partial Inversion Scanner */}
        <div
          style={{
            background: surfaceCard,
            backdropFilter: 'blur(16px)',
            borderRadius: 18,
            border: `1.5px solid ${frame >= 180 ? (isInverting ? '#10b981' : accent) : cardBorder}`,
            boxShadow: frame >= 180
              ? `0 14px 34px -10px ${isInverting ? 'rgba(16,185,129,0.28)' : (dark ? 'rgba(217,70,239,0.34)' : 'rgba(126,34,206,0.2)')}`
              : '0 8px 24px -12px rgba(15, 12, 28, 0.12)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: isInverting ? verifyInk : frame >= 180 ? accent : subInk }}>
              {isInverting
                ? (zh ? '阶段 04 · 空提示词反演' : 'STAGE 04 · NULL-PROMPT INVERT')
                : (zh ? '阶段 03 · 保真水印成图' : 'STAGE 03 · FIDELITY OUTPUT')}
            </span>
            <span style={{ fontSize: 12, fontFamily: 'ui-monospace, monospace', fontWeight: 650 }}>
              {isInverting ? 'x_0 → ẑ_τ (∅)' : `PSNR 24.5 dB`}
            </span>
          </div>

          <div style={{ position: 'relative', height: 148, borderRadius: 12, overflow: 'hidden', border: `1px solid ${cardBorder}` }}>
            <img
              src={asset('/images/tide-paper/tide-car.webp')}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: frame < 180 ? 'blur(4px) brightness(0.92)' : 'none',
              }}
            />
            {/* Optical Inversion Scanner Sweep */}
            {isInverting && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${(1 - invertProg) * 88}%`,
                  height: 26,
                  background: 'linear-gradient(180deg, rgba(16,185,129,0) 0%, rgba(52,211,153,0.55) 50%, rgba(16,185,129,0) 100%)',
                  borderTop: '2px solid #34d399',
                }}
              />
            )}
            {/* Inset contrast badge vs Tree-Ring */}
            <div style={{
              position: 'absolute',
              left: 10,
              bottom: 8,
              padding: '3px 9px',
              borderRadius: 8,
              fontSize: 11.5,
              fontWeight: 600,
              background: 'rgba(15, 13, 24, 0.78)',
              color: '#f8fafc',
            }}>
              {isInverting
                ? (zh ? '无需原提示词恢复频谱' : 'Zero-prompt ring recovery')
                : (zh ? '朝向与细节同无水印参照一致' : 'Preserves front-quarter pose')}
            </div>
          </div>

          <div style={{ fontSize: 12.5, color: subInk, display: 'flex', justifyContent: 'space-between' }}>
            <span>{zh ? '7 类攻击 TPR@1%FPR' : '7-attack TPR@1%FPR'}</span>
            <strong style={{ color: isInverting ? verifyInk : ink }}>0.986 · AUC 0.999</strong>
          </div>
        </div>
      </div>

      {/* BOTTOM STAGE: 3D-Angled Subspace Decomposition + Live Adaptive Budget Telemetry */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: '1.52fr 1fr',
          gap: 20,
          alignItems: 'stretch',
        }}
      >
        {/* Left: Isometric Orthogonal Subspace Projection Visual */}
        <div
          style={{
            background: surfaceCard,
            backdropFilter: 'blur(16px)',
            borderRadius: 18,
            border: `1px solid ${cardBorder}`,
            padding: '16px 20px',
            display: 'grid',
            gridTemplateRows: 'auto 1fr',
            boxShadow: '0 10px 28px -14px rgba(15, 12, 28, 0.14)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <strong style={{ fontSize: 14.5, fontWeight: 700 }}>
              {zh ? '局部文本子空间正交分解 (Π_Bt^⊥ Δ_t^wm)' : 'Orthogonal Subspace Projection (Π_Bt^⊥ Δ_t^wm)'}
            </strong>
            <span style={{ fontSize: 12, color: subInk }}>
              {zh ? '消除 CFG 语义方向干扰' : 'Eliminates CFG semantic drift'}
            </span>
          </div>

          <svg viewBox="0 0 600 235" style={{ width: '100%', height: '100%', overflow: 'visible' }} aria-hidden="true">
            <defs>
              <linearGradient id="plane-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={indigo} stopOpacity={dark ? '0.24' : '0.13'} />
                <stop offset="100%" stopColor={accent} stopOpacity={dark ? '0.09' : '0.05'} />
              </linearGradient>
              <linearGradient id="orth-vec" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor={indigo} />
                <stop offset="100%" stopColor={accent} />
              </linearGradient>
            </defs>

            {/* Isometric Text-Guidance Subspace Plane B_t */}
            <polygon
              points="54,176 238,108 552,134 368,204"
              fill="url(#plane-grad)"
              stroke={dark ? 'rgba(165,180,252,0.34)' : 'rgba(79,70,229,0.28)'}
              strokeWidth="1.5"
            />
            {/* Subspace Grid Lines */}
            <line x1="146" y1="142" x2="460" y2="168" stroke={dark ? 'rgba(255,255,255,0.08)' : 'rgba(79,70,229,0.1)'} strokeWidth="1" />
            <line x1="295" y1="121" x2="180" y2="190" stroke={dark ? 'rgba(255,255,255,0.08)' : 'rgba(79,70,229,0.1)'} strokeWidth="1" />
            <line x1="418" y1="128" x2="300" y2="196" stroke={dark ? 'rgba(255,255,255,0.08)' : 'rgba(79,70,229,0.1)'} strokeWidth="1" />

            <text x="86" y="196" fontSize="12" fontWeight="650" fill={subInk}>
              {zh ? '近期文本残差张成平面 B_t = span{Δ_k^txt}' : 'Recent text-guidance subspace B_t = span{Δ_k^txt}'}
            </text>

            {/* Origin z_t on plane */}
            {(() => {
              const ox = 236;
              const oy = 158;
              const sway = Math.sin(frame * 0.055) * 10;
              const txtX = ox + 178;
              const txtY = oy - 12 + sway * 0.35;
              const projX = ox + 102;
              const projY = oy - 7 + sway * 0.2;
              const orthLift = 96 + 10 * Math.cos(frame * 0.06);
              const orthX = ox;
              const orthY = oy - orthLift;
              const rawX = projX;
              const rawY = projY - orthLift;
              const cancelFade = frame >= 180 ? interpolate(guideProg, [0, 0.5], [0.85, 0.28], { extrapolateRight: 'clamp' }) : 0.72;

              return (
                <g>
                  {/* Text guidance vector Delta^txt */}
                  <line x1={ox} y1={oy} x2={txtX} y2={txtY} stroke={indigo} strokeWidth="3" strokeLinecap="round" />
                  <polygon points={`${txtX + 8},${txtY} ${txtX - 5},${txtY - 5} ${txtX - 4},${txtY + 5}`} fill={indigo} />
                  <text x={txtX + 14} y={txtY + 4} fontSize="12.5" fontWeight="700" fill={indigo}>
                    {zh ? '文本引导 Δ_t^txt' : 'Text Δ_t^txt'}
                  </text>

                  {/* Rejected parallel conflict component Pi_Bt(Delta^wm) */}
                  <line
                    x1={ox}
                    y1={oy}
                    x2={projX}
                    y2={projY}
                    stroke="#f43f5e"
                    strokeOpacity={cancelFade}
                    strokeWidth="2.6"
                    strokeDasharray="6 4"
                  />
                  <text x={projX + 8} y={projY + 18} fontSize="11.5" fontWeight="650" fill="#f43f5e" opacity={0.9}>
                    {zh ? '冲突投影 Π(Δ^wm) → 已剔除' : 'Conflict Π(Δ^wm) → cancelled'}
                  </text>

                  {/* Parallelogram drop lines */}
                  <line x1={rawX} y1={rawY} x2={projX} y2={projY} stroke={subInk} strokeOpacity="0.35" strokeDasharray="4 4" />
                  <line x1={rawX} y1={rawY} x2={orthX} y2={orthY} stroke={subInk} strokeOpacity="0.35" strokeDasharray="4 4" />

                  {/* Raw unprojected watermark residual */}
                  <line x1={ox} y1={oy} x2={rawX} y2={rawY} stroke={subInk} strokeOpacity="0.55" strokeWidth="2" />
                  <circle cx={rawX} cy={rawY} r="4" fill={subInk} />
                  <text x={rawX + 10} y={rawY + 4} fontSize="12" fontWeight="600" fill={subInk}>
                    {zh ? '原始水印残差 Δ_t^wm' : 'Raw residual Δ_t^wm'}
                  </text>

                  {/* Right-angle marker */}
                  <polyline
                    points={`${ox},${oy - 15} ${ox + 15},${oy - 16} ${ox + 15},${oy - 1}`}
                    fill="none"
                    stroke={accent}
                    strokeWidth="1.8"
                  />

                  {/* Pure Orthogonal Watermark Vector Delta_perp^wm */}
                  <line x1={ox} y1={oy} x2={orthX} y2={orthY} stroke="url(#orth-vec)" strokeWidth="4" strokeLinecap="round" />
                  <polygon points={`${orthX},${orthY - 9} ${orthX - 6},${orthY + 4} ${orthX + 6},${orthY + 4}`} fill={accent} />
                  <circle cx={orthX} cy={orthY} r="12" fill={accent} opacity="0.18" />
                  <text x={orthX - 14} y={orthY - 14} textAnchor="end" fontSize="13" fontWeight="750" fill={accent}>
                    {zh ? '正交保留分量 Δ_t,⊥^wm' : 'Orthogonal Δ_t,⊥^wm'}
                  </text>

                  {/* Anchor point */}
                  <circle cx={ox} cy={oy} r="5.5" fill={ink} />
                </g>
              );
            })()}
          </svg>
        </div>

        {/* Right: Adaptive Guidance Budget Telemetry Panel */}
        <div
          style={{
            background: surfaceCard,
            backdropFilter: 'blur(16px)',
            borderRadius: 18,
            border: `1px solid ${cardBorder}`,
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 10px 28px -14px rgba(15, 12, 28, 0.14)',
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 14.5, fontWeight: 700 }}>
                {zh ? '自适应预算分配引擎' : 'Adaptive Guidance Budget'}
              </strong>
              <code style={{ fontSize: 11.5, color: accent, fontWeight: 700 }}>
                g_txt + g_wm = s
              </code>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: subInk, lineHeight: 1.45 }}>
              {zh
                ? '根据冲突比 ct、轨迹曲率 κt 与幅度比 rt 动态收放水印引导份额'
                : 'Dynamically throttles watermark weight under high conflict or sharp text turns'}
            </p>
          </div>

          <div style={{ display: 'grid', gap: 13 }}>
            {/* Meter 1 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                <span style={{ color: subInk }}>{zh ? '子空间冲突率 c_t' : 'Subspace conflict c_t'}</span>
                <strong style={{ fontFamily: 'ui-monospace, monospace' }}>{conflictPct}%</strong>
              </div>
              <div style={{ height: 7, borderRadius: 999, background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(24,20,38,0.08)', overflow: 'hidden' }}>
                <div style={{ width: `${conflictPct}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #fb7185, #e879f9)' }} />
              </div>
            </div>

            {/* Meter 2 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                <span style={{ color: subInk }}>{zh ? '文本轨迹曲率 κ_t' : 'Trajectory curvature κ_t'}</span>
                <strong style={{ fontFamily: 'ui-monospace, monospace' }}>{curvatureVal.toFixed(2)}</strong>
              </div>
              <div style={{ height: 7, borderRadius: 999, background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(24,20,38,0.08)', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, curvatureVal * 320)}%`, height: '100%', borderRadius: 999, background: `linear-gradient(90deg, ${indigo}, #38bdf8)` }} />
              </div>
            </div>

            {/* Meter 3 */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                <span style={{ color: subInk }}>{zh ? '实时正交预算 η_t' : 'Orthogonal budget η_t'}</span>
                <strong style={{ fontFamily: 'ui-monospace, monospace', color: accent }}>{budgetEta.toFixed(2)}</strong>
              </div>
              <div style={{ height: 7, borderRadius: 999, background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(24,20,38,0.08)', overflow: 'hidden' }}>
                <div style={{ width: `${budgetEta * 100}%`, height: '100%', borderRadius: 999, background: `linear-gradient(90deg, ${indigo}, ${accent})` }} />
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '9px 12px',
              borderRadius: 11,
              background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(106,0,95,0.055)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 12,
            }}
          >
            <span style={{ color: subInk }}>{zh ? '当前活跃去噪步' : 'Active denoising step'}</span>
            <strong style={{ fontFamily: 'ui-monospace, monospace', color: isInverting ? verifyInk : accent }}>
              {isInverting ? `Invert → τ = ${stepReadout}` : `Step t = ${stepReadout}`}
            </strong>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function TideProcess() {
  const [readback, setReadback] = useState(false);
  const { dark, hasWebGL } = useCompositionAppearance();
  const { language } = useLanguage();
  const zh = language === 'zh';

  return (
    <RemotionStage
      id="trajectory-figure"
      stageId="timing-study"
      className="tide-process"
      stageClassName="tide-field"
      stageData={{ 'data-direction': readback ? 'read' : 'generate' }}
      eyebrow={{
        en: 'TIDE · Mid-Trajectory Spectral Injection & Orthogonal Guidance',
        zh: 'TIDE · 中段频域水印注入与正交子空间引导',
      }}
      captionLead={{
        en: 'Decoupling watermark survival from semantic composition.',
        zh: '解耦水印频谱留存与文本语义构图。',
      }}
      captionBody={{
        en: 'Early denoising locks in scene geometry from an untouched seed; step τ embeds a conjugate-symmetric Fourier ring, subsequent steps project out text-subspace conflicts via Π⊥, and null-prompt partial inversion verifies the ring without the original prompt.',
        zh: '前段采样在无扰动种子上确立全局构图；第 τ 步注入共轭对称傅里叶环带后，后续步通过正交投影 Π⊥ 剥离文本冲突并按曲率分配引导预算，核验时仅凭空提示词部分反演即可回读频谱证据。',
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
