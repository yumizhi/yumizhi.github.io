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
const lightMesh = ['#fbfbfd', '#ebe5f2', '#f7f6fa', '#f0ecf5'];
const darkMesh = ['#15151b', '#281e30', '#1b1a23', '#17161e'];

const stages = [
  { en: 'Antithetic Bernoulli sampling · ARM', zh: '对偶伯努利抽样 · ARM 无偏梯度估计' },
  { en: 'Bounded continuous amplitude step', zh: '固定离散掩码 · 连续有界幅度收敛' },
  { en: 'Probability-ranked binary pruning', zh: '按学习概率排序 · 二分搜索剪除冗余' },
] as const;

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
    x: 74 + (c / (cols - 1)) * (W - 148),
    y: 122 + (r / (rows - 1)) * (H - 188),
    isFinal,
    isPruned,
    amp: (frac > 0.5 ? 1 : -1) * (0.58 + frac * 0.4),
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

function paintSasbo(ctx: CanvasRenderingContext2D, t: number, dark: boolean, zh: boolean) {
  ctx.clearRect(0, 0, W, H);

  const ink = dark ? 'rgba(245,245,247,0.88)' : 'rgba(29,29,31,0.84)';
  const muted = dark ? 'rgba(245,245,247,0.52)' : 'rgba(29,29,31,0.5)';
  const dotIdle = dark ? 'rgba(245,245,247,0.2)' : 'rgba(29,29,31,0.16)';
  const plum = dark ? '#e1a8f5' : '#6a005f';
  const plumSoft = dark ? 'rgba(225,168,245,0.26)' : 'rgba(106,0,95,0.18)';
  const plumWave = dark ? 'rgba(225,168,245,0.13)' : 'rgba(106,0,95,0.085)';

  const phase1 = clamp01(t / 0.42);
  const phase2 = clamp01((t - 0.42) / 0.3);
  const phase3 = clamp01((t - 0.72) / 0.28);

  // Subtle horizontal tensor coordinate lines
  ctx.strokeStyle = dark ? 'rgba(245,245,247,0.05)' : 'rgba(29,29,31,0.045)';
  ctx.lineWidth = 1;
  for (let r = 0; r < rows; r++) {
    const y = 122 + (r / (rows - 1)) * (H - 188);
    ctx.beginPath();
    ctx.moveTo(58, y);
    ctx.lineTo(W - 58, y);
    ctx.stroke();
  }

  // Phase 1: Antithetic M- & M+ coupled sweeps
  if (t < 0.46) {
    const fade = t > 0.38 ? 1 - ease((t - 0.38) / 0.08) : 1;
    const u = 0.14 + 0.72 * (0.5 - 0.5 * Math.cos(phase1 * Math.PI * 2));
    const leftX = 58 + u * (W - 116);
    const rightX = W - 58 - u * (W - 116);

    ctx.save();
    ctx.globalAlpha = fade;
    const gradL = ctx.createLinearGradient(leftX - 72, 0, leftX, 0);
    gradL.addColorStop(0, 'transparent');
    gradL.addColorStop(1, plumWave);
    ctx.fillStyle = gradL;
    ctx.fillRect(leftX - 72, 98, 72, H - 144);

    const gradR = ctx.createLinearGradient(rightX, 0, rightX + 72, 0);
    gradR.addColorStop(0, plumWave);
    gradR.addColorStop(1, 'transparent');
    ctx.fillStyle = gradR;
    ctx.fillRect(rightX, 98, 72, H - 144);

    ctx.strokeStyle = plumSoft;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(leftX, 98);
    ctx.lineTo(leftX, H - 46);
    ctx.moveTo(rightX, 98);
    ctx.lineTo(rightX, H - 46);
    ctx.stroke();
    ctx.restore();
  }

  for (const n of nodes) {
    let activeWeight = 0;
    if (n.isFinal) {
      activeWeight = t < 0.42 ? 0.35 + 0.65 * ease(phase1) : 1;
    } else if (n.isPruned) {
      if (t < 0.42) activeWeight = 0.25 + 0.55 * ease(phase1);
      else if (t < 0.72) activeWeight = 0.8;
      else activeWeight = t < n.pruneAt ? 0.8 : Math.max(0, 0.8 * (1 - ease((t - n.pruneAt) / 0.08)));
    } else {
      activeWeight = t < 0.42 ? Math.max(0, Math.sin(phase1 * Math.PI * 3 + n.idx) * 0.34 * (1 - phase1 * 0.6)) : 0;
    }

    if (activeWeight > 0.15) {
      const haloR = (n.isFinal && t > 0.72 ? 15 : 11) * activeWeight;
      ctx.fillStyle = plumSoft;
      ctx.beginPath();
      ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2);
      ctx.fill();
    }

    if (t >= 0.4 && activeWeight > 0.1) {
      const barReveal = ease(phase2) * activeWeight;
      const barH = n.amp * 19 * barReveal;
      ctx.strokeStyle = plum;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(n.x, n.y - barH);
      ctx.stroke();
    }

    ctx.fillStyle = activeWeight > 0.2 ? plum : dotIdle;
    ctx.beginPath();
    ctx.arc(n.x, n.y, activeWeight > 0.2 ? 3.2 + 1.6 * activeWeight : 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const activeCount = t < 0.72 ? 12 : nodes.filter(n => n.isFinal || (n.isPruned && t < n.pruneAt)).length;
  ctx.font = '500 11.5px "Inter Variable", "Noto Sans SC Variable", sans-serif';
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.fillText(zh ? '扰动分解  δ = M ⊙ E' : 'Factorization  δ = M ⊙ E', 58, H - 20);

  ctx.textAlign = 'right';
  ctx.fillStyle = plum;
  ctx.fillText(zh ? `当前激活坐标 ‖M‖₀ = ${activeCount}` : `Active support ‖M‖₀ = ${activeCount}`, W - 58, H - 20);

  if (phase3 > 0.6) {
    ctx.textAlign = 'center';
    ctx.fillStyle = muted;
    ctx.fillText(zh ? '冗余通道已剔除，仅保留最小稀疏支撑集' : 'Redundant entries pruned to minimal support', W / 2, H - 20);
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
  const zh = language === 'zh';

  function draw(value: number) {
    const ctx = canvas.current?.getContext('2d');
    if (ctx) paintSasbo(ctx, value, dark, zh);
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
  }, [dark, zh]);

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
            grainOverlay={0.05}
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
              <button type="button" className="apple-visual-btn" onClick={togglePause} aria-label={paused ? (zh ? '播放动画' : 'Play animation') : (zh ? '暂停动画' : 'Pause animation')}>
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
          aria-label={zh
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
