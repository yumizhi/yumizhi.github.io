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
const lightMesh = ['#f8f8fa', '#e5dfea', '#f5f4f7', '#ece8f0'];
const darkMesh = ['#17161d', '#2e2434', '#1f1d27', '#1a1922'];

const surrogates = ['VGG19', 'VGG16', 'ResNet101', 'ResNet152', 'DenseNet201', 'DenseNet169'];
const targets = ['ResNet50', 'InceptionV3', 'MobileNetV2', 'MnasNet1.0', 'AlexNet', 'SqueezeNet'];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function ease(v: number) {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
}

function paintSam(ctx: CanvasRenderingContext2D, rawProgress: number, dark: boolean) {
  ctx.clearRect(0, 0, W, H);

  const episode = Math.floor(rawProgress * 3) % 3;
  const localT = (rawProgress * 3) % 1;
  const queryIdx = [3, 1, 4][episode];
  const unusedIdx = [5, 4, 0][episode];

  const ink = dark ? '#f5f5f7' : '#1d1d1f';
  const muted = dark ? 'rgba(245,245,247,0.45)' : 'rgba(29,29,31,0.48)';
  const faint = dark ? 'rgba(245,245,247,0.12)' : 'rgba(29,29,31,0.11)';
  const plum = dark ? '#e1a8f5' : '#6a005f';
  const plumSoft = dark ? 'rgba(225,168,245,0.24)' : 'rgba(106,0,95,0.18)';
  const nodeFill = dark ? '#201e27' : '#ffffff';

  const ringCx = 165;
  const ringCy = 204;
  const ringR = 86;
  const proposalX = 368;
  const proposalY = 204;
  const gateX = 516;
  const wallX = 584;

  // Faint surrogate orbital guide
  ctx.strokeStyle = faint;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Surrogate coordinates around orbit
  const sPts = surrogates.map((name, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / surrogates.length;
    return { name, x: ringCx + Math.cos(a) * ringR, y: ringCy + Math.sin(a) * ringR };
  });

  // Phase timings within each episode:
  // 0.00 - 0.38: Support consensus flows to proposal
  // 0.34 - 0.68: Query model evaluates & filters proposal
  // 0.64 - 1.00: Sparse projection beam crosses wall to unseen targets
  const pSupport = ease(localT / 0.38);
  const pQuery = ease((localT - 0.34) / 0.34);
  const pTransfer = ease((localT - 0.64) / 0.34);

  // Support consensus paths + moving particles
  sPts.forEach((pt, i) => {
    if (i === queryIdx || i === unusedIdx) return;
    ctx.strokeStyle = dark ? 'rgba(245,245,247,0.16)' : 'rgba(29,29,31,0.14)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.quadraticCurveTo((pt.x + proposalX) / 2, pt.y * 0.4 + proposalY * 0.6, proposalX, proposalY);
    ctx.stroke();

    if (localT < 0.55) {
      const k = pSupport;
      const cx = (pt.x + proposalX) / 2;
      const cy = pt.y * 0.4 + proposalY * 0.6;
      const px = (1 - k) * (1 - k) * pt.x + 2 * (1 - k) * k * cx + k * k * proposalX;
      const py = (1 - k) * (1 - k) * pt.y + 2 * (1 - k) * k * cy + k * k * proposalY;
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Query model feedback curve (NJU plum)
  const qPt = sPts[queryIdx];
  const qCtrlX = (qPt.x + proposalX) / 2 + 12;
  const qCtrlY = qPt.y > proposalY ? proposalY + 72 : proposalY - 72;
  ctx.strokeStyle = plumSoft;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(qPt.x, qPt.y);
  ctx.quadraticCurveTo(qCtrlX, qCtrlY, proposalX, proposalY);
  ctx.stroke();

  if (pQuery > 0 && pQuery < 1) {
    const k = pQuery;
    const px = (1 - k) * (1 - k) * qPt.x + 2 * (1 - k) * k * qCtrlX + k * k * proposalX;
    const py = (1 - k) * (1 - k) * qPt.y + 2 * (1 - k) * k * qCtrlY + k * k * proposalY;
    ctx.fillStyle = plumSoft;
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = plum;
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Projection rail: proposal -> sparse top-k gate -> held-out targets
  ctx.strokeStyle = faint;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(proposalX, proposalY);
  ctx.lineTo(gateX, proposalY);
  ctx.stroke();

  // Top-k Projection aperture lens
  ctx.strokeStyle = plum;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gateX, proposalY - 34);
  ctx.lineTo(gateX, proposalY - 12);
  ctx.moveTo(gateX, proposalY + 12);
  ctx.lineTo(gateX, proposalY + 34);
  ctx.stroke();

  ctx.fillStyle = muted;
  ctx.font = '500 10.5px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('𝒫(vᵢ)', gateX, proposalY - 42);
  ctx.fillText('ℓ₀ ≤ k', gateX, proposalY + 50);

  // Dashed black-box boundary wall
  ctx.strokeStyle = dark ? 'rgba(245,245,247,0.24)' : 'rgba(29,29,31,0.22)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(wallX, 104);
  ctx.lineTo(wallX, H - 46);
  ctx.stroke();
  ctx.setLineDash([]);

  // Held-out target nodes on right
  const tPts = targets.map((name, i) => ({
    name,
    x: 646,
    y: 122 + (i / (targets.length - 1)) * (H - 178),
  }));

  tPts.forEach(tp => {
    ctx.strokeStyle = pTransfer > 0.25 ? plumSoft : faint;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(gateX, proposalY);
    ctx.quadraticCurveTo(wallX + 10, (proposalY + tp.y) / 2, tp.x, tp.y);
    ctx.stroke();

    if (pTransfer > 0.05) {
      const glow = ease((pTransfer - 0.35) / 0.5);
      if (glow > 0) {
        ctx.fillStyle = plumSoft;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 9 * glow, 0, Math.PI * 2);
        ctx.fill();
      }
      if (pTransfer < 0.92) {
        const k = pTransfer;
        const cx = wallX + 10;
        const cy = (proposalY + tp.y) / 2;
        const px = (1 - k) * (1 - k) * gateX + 2 * (1 - k) * k * cx + k * k * tp.x;
        const py = (1 - k) * (1 - k) * proposalY + 2 * (1 - k) * k * cy + k * k * tp.y;
        ctx.fillStyle = plum;
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = pTransfer > 0.65 ? plum : nodeFill;
    ctx.strokeStyle = pTransfer > 0.65 ? plum : muted;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(tp.x, tp.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = '500 10.5px "Inter Variable", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(tp.name, tp.x + 11, tp.y + 3.5);
  });

  // Animated transfer beam from proposal to gate
  if (pTransfer > 0) {
    const beamX = proposalX + (gateX - proposalX) * Math.min(1, pTransfer * 2);
    ctx.strokeStyle = plum;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(proposalX, proposalY);
    ctx.lineTo(beamX, proposalY);
    ctx.stroke();
  }

  // Central proposal node
  ctx.fillStyle = plumSoft;
  ctx.beginPath();
  ctx.arc(proposalX, proposalY, 13 + 5 * Math.sin(pQuery * Math.PI), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = nodeFill;
  ctx.strokeStyle = plum;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(proposalX, proposalY, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = '600 11px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('xᵢ,ₖ', proposalX, proposalY + 25);

  // Surrogate nodes drawn on top
  sPts.forEach((pt, i) => {
    const isQuery = i === queryIdx;
    const isUnused = i === unusedIdx;
    if (isQuery) {
      ctx.fillStyle = plumSoft;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isQuery ? plum : nodeFill;
    ctx.strokeStyle = isQuery ? plum : isUnused ? faint : ink;
    ctx.lineWidth = isQuery ? 2 : 1.4;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isQuery ? 6.5 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isQuery ? plum : isUnused ? faint : muted;
    ctx.font = `${isQuery ? '600' : '500'} 10px "Inter Variable", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(pt.name, pt.x, pt.y + (pt.y < ringCy ? -11 : 17));
  });

  // Subtle bottom legend
  ctx.fillStyle = muted;
  ctx.font = '500 11px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`Episode ${episode + 1} · Query: ${surrogates[queryIdx]}`, 64, H - 18);
  ctx.textAlign = 'right';
  ctx.fillText('6 Unseen Black-Box Targets (eval only)', W - 34, H - 18);
}

export function SamDiagram() {
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<ReturnType<typeof animate> | null>(null);
  const onScreen = useRef(true);
  const userPaused = useRef(false);
  const progress = useMotionValue(0.28);

  const [episode, setEpisode] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hasShader, setHasShader] = useState(false);

  const reduced = useReducedMotionPreference();
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();

  function draw(value: number) {
    const ctx = canvas.current?.getContext('2d');
    if (ctx) paintSam(ctx, value, dark);
  }

  useMotionValueEvent(progress, 'change', value => {
    draw(value);
    setEpisode(Math.floor(value * 3) % 3);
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
      progress.jump(0.28);
      draw(0.28);
      return;
    }

    progress.jump(0);
    controls.current = animate(progress, 1, {
      duration: 12.6,
      ease: 'linear',
      repeat: Infinity,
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

  const queryName = surrogates[[3, 1, 4][episode]];

  return (
    <figure id="handoff-figure" ref={figure} className="apple-visual">
      <div className="apple-visual-stage" style={{ aspectRatio: `${W} / ${H}` }}>
        {hasShader && (
          <StaticMeshGradient
            className="apple-visual-shader"
            colors={dark ? darkMesh : lightMesh}
            positions={18}
            mixing={0.74}
            waveX={0.25}
            grainOverlay={0.07}
            maxPixelCount={400000}
            aria-hidden="true"
          />
        )}
        <div className="apple-visual-header">
          <div className="apple-visual-title">
            <span><Localized en="SAM · Meta-Transfer Loop" zh="SAM · 元学习迁移循环" /></span>
            <strong aria-live="polite">
              <Localized en={`Support consensus → Query (${queryName}) → Top-k projection`} zh={`支持集共识 → 查询过滤 (${queryName}) → 稀疏投影`} />
            </strong>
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
            ? 'SAM 元学习迁移过程动画：四个支持模型汇聚梯度，轮换的查询模型提供跨架构反馈，经空间像素预算投影后评估于六个独立黑盒模型。'
            : 'Animated SAM meta-transfer loop: four support surrogates form consensus proposals, a rotating query model provides cross-architecture feedback, and closed-form top-k projection produces samples tested on six unseen black-box models.'}
        />
      </div>
      <figcaption>
        <strong><Localized en="Rotating query feedback before projection." zh="轮换查询反馈与空间像素投影。" /></strong>{' '}
        <Localized
          en="Surrogate weights stay frozen as models rotate between support consensus and held-out query roles. The six unseen classifiers on the right never supply gradients."
          zh="替代模型池权重全程冻结，不同架构轮流承担支持共识与留一查询角色；右侧六个独立黑盒目标仅在最终评估时接收对抗样本。"
        />
      </figcaption>
    </figure>
  );
}
