'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent } from 'motion/react';
import { useReducedMotionPreference } from '../use-reduced-motion-preference';
import { Pause, Play } from 'lucide-react';
import { StaticMeshGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { Localized, useLanguage } from '../language';
import '../apple-canvas.css';

const W = 780;
const H = 370;
const lightMesh = ['#f8f8fa', '#e6e0eb', '#f5f4f7', '#ece8f0'];
const darkMesh = ['#17161d', '#2d2333', '#1e1d26', '#191821'];

const stages = [
  { en: 'Antithetic mask sampling · ARM', zh: '对偶掩码抽样 · ARM 估计' },
  { en: 'Bounded amplitude optimization', zh: '固定掩码 · 连续幅度优化' },
  { en: 'Probability-ranked binary pruning', zh: '按概率排序 · 二分剪除冗余' },
] as const;

// Deterministic 14 x 6 coordinate lattice with 5 surviving sparse targets + 7 pruned candidates
const cols = 14;
const rows = 6;
const finalIndices = new Set([17, 32, 46, 52, 65]);
const prunedIndices = new Set([10, 21, 24, 38, 41, 59, 73]);

const nodes = Array.from({ length: cols * rows }, (_, idx) => {
  const c = idx % cols;
  const r = Math.floor(idx / cols);
  const isFinal = finalIndices.has(idx);
  const isPruned = prunedIndices.has(idx);
  const seed = Math.sin(idx * 12.9898) * 43758.5453;
  const frac = seed - Math.floor(seed);
  return {
    idx,
    x: 84 + (c / (cols - 1)) * (W - 168),
    y: 126 + (r / (rows - 1)) * (H - 188),
    isFinal,
    isPruned,
    prob: isFinal ? 0.78 + frac * 0.16 : isPruned ? 0.44 + frac * 0.18 : 0.08 + frac * 0.16,
    amp: (frac > 0.5 ? 1 : -1) * (0.55 + frac * 0.42),
    pruneAt: isPruned ? 0.72 + ((idx * 17) % 100) / 420 : 2,
  };
});

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function ease(v: number) {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
}

function paintSasbo(ctx: CanvasRenderingContext2D, t: number, dark: boolean) {
  ctx.clearRect(0, 0, W, H);

  const ink = dark ? 'rgba(245,245,247,0.88)' : 'rgba(29,29,31,0.84)';
  const muted = dark ? 'rgba(245,245,247,0.22)' : 'rgba(29,29,31,0.16)';
  const plum = dark ? '#e1a8f5' : '#6a005f';
  const plumSoft = dark ? 'rgba(225,168,245,0.26)' : 'rgba(106,0,95,0.20)';
  const plumWave = dark ? 'rgba(225,168,245,0.14)' : 'rgba(106,0,95,0.09)';

  const phase1 = clamp01(t / 0.42);
  const phase2 = clamp01((t - 0.42) / 0.30);
  const phase3 = clamp01((t - 0.72) / 0.28);

  // Subtle horizontal coordinate guide rails
  ctx.strokeStyle = dark ? 'rgba(245,245,247,0.05)' : 'rgba(29,29,31,0.05)';
  ctx.lineWidth = 1;
  for (let r = 0; r < rows; r++) {
    const y = 126 + (r / (rows - 1)) * (H - 188);
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.lineTo(W - 64, y);
    ctx.stroke();
  }

  // Phase 1: Paired antithetic sampling sweep (M- from left, M+ from right)
  if (t < 0.46) {
    const fade = t > 0.38 ? 1 - ease((t - 0.38) / 0.08) : 1;
    const u = 0.14 + 0.72 * (0.5 - 0.5 * Math.cos(phase1 * Math.PI * 2));
    const leftX = 64 + u * (W - 128);
    const rightX = W - 64 - u * (W - 128);

    ctx.save();
    ctx.globalAlpha = fade;
    const gradL = ctx.createLinearGradient(leftX - 70, 0, leftX, 0);
    gradL.addColorStop(0, 'transparent');
    gradL.addColorStop(1, plumWave);
    ctx.fillStyle = gradL;
    ctx.fillRect(leftX - 70, 102, 70, H - 140);

    const gradR = ctx.createLinearGradient(rightX, 0, rightX + 70, 0);
    gradR.addColorStop(0, plumWave);
    gradR.addColorStop(1, 'transparent');
    ctx.fillStyle = gradR;
    ctx.fillRect(rightX, 102, 70, H - 140);

    ctx.strokeStyle = plumSoft;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(leftX, 102);
    ctx.lineTo(leftX, H - 38);
    ctx.moveTo(rightX, 102);
    ctx.lineTo(rightX, H - 38);
    ctx.stroke();
    ctx.restore();
  }

  // Draw coordinate lattice nodes
  for (const n of nodes) {
    let activeWeight = 0;
    if (n.isFinal) {
      activeWeight = t < 0.42 ? 0.35 + 0.65 * ease(phase1) : 1;
    } else if (n.isPruned) {
      if (t < 0.42) activeWeight = 0.25 + 0.55 * ease(phase1);
      else if (t < 0.72) activeWeight = 0.8;
      else activeWeight = t < n.pruneAt ? 0.8 : Math.max(0, 0.8 * (1 - ease((t - n.pruneAt) / 0.08)));
    } else {
      const shimmer = t < 0.42 ? Math.max(0, Math.sin(phase1 * Math.PI * 3 + n.idx) * 0.35 * (1 - phase1 * 0.6)) : 0;
      activeWeight = shimmer;
    }

    // Soft halo for active candidates
    if (activeWeight > 0.15) {
      const haloR = (n.isFinal && t > 0.72 ? 15 : 11) * activeWeight;
      ctx.fillStyle = plumSoft;
      ctx.beginPath();
      ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Phase 2 & 3: Bounded continuous amplitude bar [-eps, +eps] on active coordinates
    if (t >= 0.40 && activeWeight > 0.1) {
      const barReveal = ease(phase2) * activeWeight;
      const barH = n.amp * 18 * barReveal;
      ctx.strokeStyle = plum;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(n.x, n.y - barH);
      ctx.stroke();
    }

    // Core coordinate dot
    ctx.fillStyle = activeWeight > 0.2 ? plum : muted;
    ctx.beginPath();
    ctx.arc(n.x, n.y, activeWeight > 0.2 ? 3.2 + 1.6 * activeWeight : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Minimal bottom status metric strip painted directly on canvas (zero boxes)
  const activeCount = t < 0.42 ? 12 : t < 0.72 ? 12 : nodes.filter(n => n.isFinal || (n.isPruned && t < n.pruneAt)).length;
  ctx.fillStyle = ink;
  ctx.font = '500 12px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`δ = M ⊙ E`, 64, H - 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = plum;
  ctx.fillText(`‖M‖₀ = ${activeCount} active coordinates`, W - 64, H - 20);
  if (phase3 > 0.65) {
    ctx.textAlign = 'center';
    ctx.fillStyle = dark ? 'rgba(245,245,247,0.58)' : 'rgba(29,29,31,0.52)';
    ctx.fillText('Minimal support retained', W / 2, H - 20);
  }
}

export function SasboDiagram() {
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<ReturnType<typeof animate> | null>(null);
  const onScreen = useRef(true);
  const userPaused = useRef(false);
  const progress = useMotionValue(0.88);

  const [stage, setStage] = useState(2);
  const [paused, setPaused] = useState(false);
  const [hasShader, setHasShader] = useState(false);

  const reduced = useReducedMotionPreference();
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();

  function draw(value: number) {
    const ctx = canvas.current?.getContext('2d');
    if (ctx) paintSasbo(ctx, value, dark);
  }

  useMotionValueEvent(progress, 'change', value => {
    draw(value);
    setStage(value < 0.42 ? 0 : value < 0.72 ? 1 : 2);
  });

  useEffect(() => {
    const probe = document.createElement('canvas').getContext('webgl2');
    setHasShader(Boolean(probe));
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    node.width = W * ratio;
    node.height = H * ratio;
    node.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(progress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark]);

  useEffect(() => {
    if (reduced) {
      progress.jump(0.96);
      draw(0.96);
      setStage(2);
      return;
    }

    progress.jump(0);
    controls.current = animate(progress, 1, {
      duration: 8.4,
      ease: 'linear',
      repeat: Infinity,
      repeatDelay: 1.0,
    });

    const node = figure.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      if (entry.isIntersecting && !userPaused.current) controls.current?.play();
      else controls.current?.pause();
    });
    observer.observe(node);

    return () => {
      observer.disconnect();
      controls.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  function togglePause() {
    const next = !userPaused.current;
    userPaused.current = next;
    setPaused(next);
    if (next) controls.current?.pause();
    else if (onScreen.current) controls.current?.play();
  }

  return (
    <figure id="mask-figure" ref={figure} className="apple-visual">
      <div className="apple-visual-stage" style={{ aspectRatio: `${W} / ${H}` }}>
        {hasShader && (
          <StaticMeshGradient
            className="apple-visual-shader"
            colors={dark ? darkMesh : lightMesh}
            positions={22}
            mixing={0.72}
            waveX={0.22}
            grainOverlay={0.07}
            maxPixelCount={400000}
            aria-hidden="true"
          />
        )}
        <div className="apple-visual-header">
          <div className="apple-visual-title">
            <span><Localized en="SASBO · Stochastic Binary Optimization" zh="SASBO · 随机二值稀疏优化" /></span>
            <strong aria-live="polite"><Localized {...stages[stage]} /></strong>
          </div>
          {!reduced && (
            <div className="apple-visual-controls">
              <button type="button" className="apple-visual-btn" onClick={togglePause} aria-label={paused ? (language === 'zh' ? '播放动画' : 'Play animation') : (language === 'zh' ? '暂停动画' : 'Pause animation')}>
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                <span>{paused ? <Localized en="Play" zh="播放" /> : <Localized en="Pause" zh="暂停" />}</span>
              </button>
            </div>
          )}
        </div>
        <canvas
          ref={canvas}
          className="apple-visual-canvas"
          width={W}
          height={H}
          role="img"
          aria-label={language === 'zh'
            ? 'SASBO 离散掩码与幅度交替优化动画：对偶抽样扫描候选坐标，收敛有界连续幅度，最后按概率二分剪除冗余像素。'
            : 'Animated SASBO optimization: antithetic ARM mask waves scan coordinates, bounded amplitudes converge on active entries, and binary search prunes redundant coordinates.'}
        />
      </div>
      <figcaption>
        <strong><Localized en="Discrete coordinates, continuous amplitudes." zh="离散坐标与连续幅度的交替收敛。" /></strong>{' '}
        <Localized
          en="Paired antithetic waves evaluate binary masks M⁻ and M⁺ across the tensor, optimize bounded amplitudes E on active entries, then prune redundant coordinates by learned probability."
          zh="对偶随机掩码 M⁻ 与 M⁺ 在张量坐标上扫描并估计无偏梯度，随后在激活位置优化有界幅度 E，最终按概率排序剪除冗余通道。"
        />
      </figcaption>
    </figure>
  );
}
