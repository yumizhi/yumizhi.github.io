'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent } from 'motion/react';
import { useReducedMotionPreference } from '../use-reduced-motion-preference';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { StaticMeshGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { Localized, useLanguage } from '../language';
import '../apple-canvas.css';
import './process.css';

const W = 780;
const H = 390;
const lightMesh = ['#fbfbfd', '#ebe5f2', '#f7f6fa', '#f0ecf5'];
const darkMesh = ['#15151b', '#281e30', '#1b1a23', '#17161e'];

const stages = [
  { en: 'Coarse layout forms from noise (T → τ)', zh: '初始噪声收敛建立全局构图 (T → τ)' },
  { en: 'Fourier ring watermark injected at step τ', zh: '在第 τ 步注入共轭对称频域水印环' },
  { en: 'Orthogonal guidance preserves text trajectory', zh: '正交子空间引导消除文本方向冲突' },
  { en: 'Null-prompt partial inversion recovers ring', zh: '空提示词部分反演回第 τ 步核验频谱' },
] as const;

const streamlines = [-0.82, -0.46, -0.18, 0.18, 0.46, 0.82];
const particles = Array.from({ length: 42 }, (_, i) => {
  const s = Math.sin(i * 19.17) * 10000;
  const f = s - Math.floor(s);
  return {
    lane: (i % 7 - 3) / 3,
    offset: f,
    radius: i % 5 === 0 ? 2.1 : 1.35,
  };
});

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function ease(v: number) {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
}

function refY(u: number) {
  return 216 - 38 * Math.sin(u * Math.PI * 1.15) - 24 * u;
}

function markedY(u: number, writeU: number) {
  if (u <= writeU) return refY(u);
  const decay = 1 - ease((u - writeU) / (1 - writeU));
  return refY(u) - 42 * decay - 6;
}

function paintTideFlow(
  ctx: CanvasRenderingContext2D,
  { value, dark, reading, zh }: { value: number; dark: boolean; reading: boolean; zh: boolean },
) {
  ctx.clearRect(0, 0, W, H);

  const ink = dark ? '#f5f5f7' : '#1d1d1f';
  const muted = dark ? 'rgba(245,245,247,0.52)' : 'rgba(29,29,31,0.52)';
  const faint = dark ? 'rgba(245,245,247,0.09)' : 'rgba(29,29,31,0.08)';
  const plum = dark ? '#e1a8f5' : '#6a005f';
  const plumSoft = dark ? 'rgba(225,168,245,0.22)' : 'rgba(106,0,95,0.15)';
  const plumGlow = dark ? 'rgba(225,168,245,0.08)' : 'rgba(106,0,95,0.06)';
  const cardBg = dark ? 'rgba(25,24,33,0.88)' : 'rgba(255,255,255,0.9)';

  const x0 = 66;
  const x1 = 714;
  const span = x1 - x0;
  const writeU = 0.38;
  const writeX = x0 + span * writeU;

  // Timeline progress mapping
  const headU = reading
    ? 1
    : value < 0.3
      ? writeU * ease(value / 0.3)
      : value < 0.5
        ? writeU
        : writeU + (1 - writeU) * ease((value - 0.5) / 0.5);
  const invU = reading ? 1 - (1 - writeU) * ease(value) : 1;

  // Soft laminar flow streamlines converging toward clean semantic attractor
  ctx.lineWidth = 1;
  for (const lane of streamlines) {
    ctx.strokeStyle = faint;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const spread = 68 * (1 - 0.78 * ease(u)) * lane;
      const px = x0 + u * span;
      const py = refY(u) + spread;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Ambient flow particles moving smoothly along field
  for (const pt of particles) {
    const u = (pt.offset + value * (reading ? -0.35 : 0.55) + 1) % 1;
    const spread = 66 * (1 - 0.78 * ease(u)) * pt.lane;
    const px = x0 + u * span;
    const py = refY(u) + spread;
    ctx.fillStyle = u > writeU && Math.abs(pt.lane) < 0.45 ? plumSoft : faint;
    ctx.beginPath();
    ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vertical step tau guide line
  ctx.strokeStyle = faint;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(writeX, 88);
  ctx.lineTo(writeX, H - 52);
  ctx.stroke();
  ctx.setLineDash([]);

  // Clean unwatermarked reference trajectory (dashed neutral)
  ctx.strokeStyle = dark ? 'rgba(245,245,247,0.34)' : 'rgba(29,29,31,0.3)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const u = i / 64;
    const px = x0 + u * span;
    const py = refY(u);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Active denoising trajectory up to headU
  const preEnd = Math.min(headU, writeU);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const u = (i / 32) * preEnd;
    const px = x0 + u * span;
    const py = refY(u);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  const prePt = { x: writeX, y: refY(writeU) };
  const postPt = { x: writeX, y: markedY(writeU, writeU) };

  // Mid-step Fourier spectrum inset & vertical phase lift at step tau
  if (headU >= writeU) {
    const lift = reading ? 1 : value < 0.3 ? 0 : ease((value - 0.3) / 0.18);
    const curPostY = prePt.y + (postPt.y - prePt.y) * lift;

    // Vertical Fourier injection connector
    ctx.strokeStyle = plum;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(writeX, prePt.y);
    ctx.lineTo(writeX, curPostY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Concentric 2D Fourier ring emblem above step tau
    const ringCx = writeX;
    const ringCy = curPostY;
    const pulse = !reading && value >= 0.3 && value < 0.52 ? Math.sin(ease((value - 0.3) / 0.22) * Math.PI) : 0;

    ctx.fillStyle = plumGlow;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, 32 + 12 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cardBg;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, 22, 0, Math.PI * 2);
    ctx.fill();

    // Spectral ring M * W inside badge
    ctx.strokeStyle = plumSoft;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, 13, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = plum;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 2.5]);
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, 13, value * 4, value * 4 + Math.PI * 1.65);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = plum;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orthogonal subspace-guided trajectory (tau -> 0) + live orthogonal vector callouts
  if (headU > writeU) {
    ctx.strokeStyle = plum;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const u = writeU + ((headU - writeU) * i) / steps;
      const px = x0 + u * span;
      const py = markedY(u, writeU);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Crisp orthogonal decomposition ticks along trajectory
    for (const uTick of [0.54, 0.68, 0.82]) {
      if (uTick > headU) continue;
      const px = x0 + uTick * span;
      const py = markedY(uTick, writeU);
      const du = 0.02;
      const tx = span * du;
      const ty = markedY(uTick + du, writeU) - py;
      const len = Math.hypot(tx, ty);
      const nx = (ty / len) * 20;
      const ny = (-tx / len) * 20;

      // Tangent text subspace vector + normal orthogonal watermark vector
      ctx.strokeStyle = muted;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + (tx / len) * 22, py + (ty / len) * 22);
      ctx.stroke();

      ctx.strokeStyle = plum;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + nx, py + ny);
      ctx.stroke();

      ctx.fillStyle = plum;
      ctx.beginPath();
      ctx.arc(px + nx, py + ny, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Null-prompt partial inversion luminous return wave (0 -> tau)
  if (reading) {
    const arcY = (u: number) => {
      const base = markedY(u, writeU);
      const s = (u - writeU) / (1 - writeU);
      return base - 48 * Math.sin(s * Math.PI);
    };

    ctx.strokeStyle = plumSoft;
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = invU + ((1 - invU) * i) / 40;
      const px = x0 + u * span;
      const py = arcY(u);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.strokeStyle = plum;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = invU + ((1 - invU) * i) / 40;
      const px = x0 + u * span;
      const py = arcY(u);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const curX = x0 + invU * span;
    const curY = arcY(invU);
    ctx.fillStyle = plumSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = plum;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Moving leading head dot during generation
    const hx = x0 + headU * span;
    const hy = headU <= writeU ? refY(headU) : markedY(headU, writeU);
    ctx.fillStyle = plumSoft;
    ctx.beginPath();
    ctx.arc(hx, hy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = headU < writeU ? ink : plum;
    ctx.beginPath();
    ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Anchor endpoints
  ctx.fillStyle = cardBg;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x0, refY(0), 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = plum;
  ctx.beginPath();
  ctx.arc(x1, markedY(1, writeU), 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fully localized axis & mechanism annotations
  ctx.font = '500 11.5px "Inter Variable", "Noto Sans SC Variable", sans-serif';
  ctx.fillStyle = muted;
  ctx.textAlign = 'left';
  ctx.fillText(zh ? '初始噪声 z_T' : 'Initial noise z_T', x0, H - 24);

  ctx.textAlign = 'center';
  ctx.fillStyle = plum;
  ctx.fillText(zh ? '第 τ 步 · 频域环写入' : 'Step τ · Fourier ring write', writeX, H - 24);

  ctx.fillStyle = muted;
  ctx.fillText(
    zh ? '虚线：无水印参照轨迹  ·  法向矢：正交引导 Δ⊥' : 'Dashed: clean reference  ·  Normals: orthogonal Δ⊥',
    writeX + (x1 - writeX) * 0.52,
    H - 64,
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  ctx.fillText(zh ? '生成图像 x_0' : 'Generated image x_0', x1, H - 24);
}

export function TideProcess() {
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<ReturnType<typeof animate> | null>(null);
  const timer = useRef<number | null>(null);
  const reading = useRef(false);
  const onScreen = useRef(true);
  const userPaused = useRef(false);
  const progress = useMotionValue(0);

  const [stage, setStage] = useState(0);
  const [readback, setReadback] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hasShader, setHasShader] = useState(false);

  const reduced = useReducedMotionPreference();
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();
  const zh = language === 'zh';

  function paint(value: number) {
    const ctx = canvas.current?.getContext('2d');
    if (ctx) paintTideFlow(ctx, { value, dark, reading: reading.current, zh });
  }

  function clearScheduled() {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }

  function runLeg(reverse: boolean, autoLoop: boolean) {
    clearScheduled();
    controls.current?.stop();
    reading.current = reverse;
    setReadback(reverse);

    if (reduced) {
      progress.jump(1);
      paint(1);
      setStage(reverse ? 3 : 2);
      return;
    }

    progress.jump(0);
    paint(0);
    setStage(reverse ? 3 : 0);

    controls.current = animate(progress, 1, {
      duration: reverse ? 2.8 : 5.4,
      ease: 'linear',
      onComplete: () => {
        if (!autoLoop || userPaused.current || !onScreen.current) return;
        timer.current = window.setTimeout(() => {
          if (!userPaused.current && onScreen.current) {
            runLeg(!reverse, true);
          }
        }, 1150);
      },
    });
    if (!onScreen.current || userPaused.current) {
      controls.current.pause();
    }
  }

  useMotionValueEvent(progress, 'change', value => {
    paint(value);
    setStage(reading.current ? 3 : value < 0.3 ? 0 : value < 0.5 ? 1 : 2);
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
    paint(progress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark, zh]);

  useEffect(() => {
    if (reduced) {
      reading.current = false;
      setReadback(false);
      progress.jump(1);
      paint(1);
      setStage(2);
      return;
    }
    runLeg(false, true);
    const node = figure.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      if (entry.isIntersecting && !userPaused.current) {
        if (controls.current) controls.current.play();
        else runLeg(reading.current, true);
      } else {
        clearScheduled();
        controls.current?.pause();
      }
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearScheduled();
      controls.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  function togglePause() {
    const next = !userPaused.current;
    userPaused.current = next;
    setPaused(next);
    if (next) {
      clearScheduled();
      controls.current?.pause();
    } else if (onScreen.current) {
      if (controls.current) controls.current.play();
      else runLeg(reading.current, true);
    }
  }

  function triggerMode(reverse: boolean) {
    userPaused.current = false;
    setPaused(false);
    runLeg(reverse, true);
  }

  return (
    <figure id="trajectory-figure" ref={figure} className="apple-visual tide-process">
      <div id="timing-study" className="apple-visual-stage tide-field" data-direction={readback ? 'read' : 'generate'}>
        {hasShader && (
          <StaticMeshGradient
            className="apple-visual-shader"
            colors={dark ? darkMesh : lightMesh}
            positions={17}
            mixing={0.74}
            waveX={0.22}
            grainOverlay={0.05}
            maxPixelCount={420000}
            aria-hidden="true"
          />
        )}
        <div className="apple-visual-header">
          <div className="apple-visual-title">
            <span><Localized en="TIDE · Phase Trajectory & Spectral Ring" zh="TIDE · 去噪相流与频域环注入" /></span>
            <strong aria-live="polite"><Localized {...stages[stage]} /></strong>
          </div>
          <div className="apple-visual-controls" role="group" aria-label={zh ? '动画控制' : 'Animation controls'}>
            {!reduced && (
              <button type="button" className="apple-visual-btn" onClick={togglePause} aria-label={paused ? (zh ? '继续播放' : 'Resume') : (zh ? '暂停' : 'Pause')}>
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                <span>{paused ? <Localized en="Play" zh="播放" /> : <Localized en="Pause" zh="暂停" />}</span>
              </button>
            )}
            <button type="button" className="apple-visual-btn" data-active={!readback} onClick={() => triggerMode(false)}>
              <Play size={13} aria-hidden="true" />
              <span><Localized en="Generate" zh="生成" /></span>
            </button>
            <button type="button" className="apple-visual-btn" data-active={readback} onClick={() => triggerMode(true)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span><Localized en="Read back" zh="反演" /></span>
            </button>
          </div>
        </div>
        <canvas
          ref={canvas}
          className="apple-visual-canvas"
          width={W}
          height={H}
          role="img"
          aria-label={zh
            ? 'TIDE 相空间流场动画：前段沿流线收敛建立构图，第 τ 步注入频域水印环，后段通过法向正交引导贴合无水印参照终点，验证时由空提示词反演回第 τ 步读取频谱。'
            : 'Animated TIDE phase-flow diagram: laminar streamlines establish layout before step tau injects the Fourier watermark ring, orthogonal normal vectors guide convergence back toward the clean endpoint, and null-prompt inversion sweeps back to step tau.'}
        />
      </div>
      <figcaption>
        <strong><Localized en="Phase-flow injection and orthogonal convergence." zh="中段频域环注入与正交收敛轨迹。" /></strong>{' '}
        <Localized
          en="Early denoising follows the clean laminar field so global composition locks in first. After the step-τ Fourier ring write, orthogonal normal updates preserve the mark while converging back to the reference attractor."
          zh="前段采样沿原始流场自然收敛以锁定全局构图；第 τ 步写入傅里叶环带后，每步沿局部文本方向的法向施加正交引导，在不偏离无水印语义终点的同时保留可反演的频谱证据。"
        />
      </figcaption>
    </figure>
  );
}
