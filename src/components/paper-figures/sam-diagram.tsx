'use client';

import { useEffect, useRef, useState } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { GrainGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { useLanguage } from '../language';
import { RemotionStage, type RemotionAct } from '../remotion-stage';

const SURROGATES = [
  { name: 'VGG19', family: 'Plain Conv' },
  { name: 'VGG16', family: 'Plain Conv' },
  { name: 'ResNet101', family: 'Residual Skip' },
  { name: 'ResNet152', family: 'Residual Skip' },
  { name: 'DenseNet201', family: 'Dense Concat' },
  { name: 'DenseNet169', family: 'Dense Concat' },
] as const;

const ACTS: readonly RemotionAct[] = [
  {
    id: 'ep1',
    frame: 0,
    endFrame: 99,
    label: { en: 'Episode i · Query ResNet152', zh: '第 i 轮 · 留一查询 ResNet152' },
    summary: {
      en: 'Inner support set S_i sums normalized gradients before sign() to cancel single-model curvature noise',
      zh: '内层支持集 S_i 先对归一化输入梯度加权求和再取符号，抵消单一架构特有的高频梯度振荡',
    },
  },
  {
    id: 'ep2',
    frame: 100,
    endFrame: 199,
    label: { en: 'Episode i+1 · Query DenseNet201', zh: '第 i+1 轮 · 留一查询 DenseNet201' },
    summary: {
      en: 'Frozen surrogates rotate roles: held-out query q_i evaluates cross-architecture direction at proposal x_{i,K}',
      zh: '冻结权重并轮换角色：未参与内层的查询模型 q_i 在候选点 x_{i,K} 处检验更新方向是否具备跨架构泛化性',
    },
  },
  {
    id: 'project',
    frame: 200,
    endFrame: 299,
    label: { en: 'Closed-Form Pixel Projection', zh: '空间像素级闭式投影' },
    summary: {
      en: 'Solves min ‖v_i − z‖_F² in closed form by retaining the k spatial pixels with largest clipped savings S_p',
      zh: '按空间位置可加分解闭式求解 min ‖v_i − z‖_F²，动态保留三通道截断净收益 S_p 最大的前 k 个像素',
    },
  },
] as const;

function SpatialPixelCanvas({ frame, dark }: { frame: number; dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = 240;
    const H = 132;
    ctx.clearRect(0, 0, W, H);

    const plum = dark ? '#d8a4ec' : '#6a005f';
    const faint = dark ? 'rgba(255,255,255,0.08)' : 'rgba(24,20,38,0.07)';

    ctx.strokeStyle = faint;
    ctx.lineWidth = 1;
    for (let x = 20; x < W; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 8);
      ctx.lineTo(x, H - 8);
      ctx.stroke();
    }
    for (let y = 16; y < H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(W - 12, y);
      ctx.stroke();
    }

    for (let i = 0; i < 26; i++) {
      const angle = i * 2.39996 + frame * 0.01;
      const rad = 12 + Math.sqrt(i / 26) * 44;
      const px = W / 2 + Math.cos(angle) * rad * 1.45;
      const py = H / 2 + Math.sin(angle) * rad * 0.92;
      const keep = i < 16;
      ctx.fillStyle = keep ? plum : (dark ? 'rgba(244,244,246,0.22)' : 'rgba(24,24,27,0.22)');
      ctx.beginPath();
      ctx.arc(px, py, keep ? 3.2 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [frame, dark]);

  return (
    <canvas
      ref={ref}
      width={240}
      height={132}
      className="apple-visual-canvas"
      style={{ width: '100%', height: 118, display: 'block' }}
      aria-label="Top-k spatial pixel budget map"
    />
  );
}

function SamComposition({ dark, zh, hasWebGL }: { dark: boolean; zh: boolean; hasWebGL: boolean }) {
  const frame = useCurrentFrame();

  const episode = frame < 100 ? 0 : frame < 200 ? 1 : 2;
  const queryIdx = episode === 0 ? 3 : episode === 1 ? 4 : 2;
  const omittedIdx = (queryIdx + 2) % 6;

  // Strict Monochrome + Restrained NJU Plum Palette
  const cardBg = dark ? 'rgba(24, 23, 31, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  const border = dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(24, 20, 34, 0.1)';
  const ink = dark ? '#f4f4f6' : '#18181b';
  const muted = dark ? '#a1a1aa' : '#52525b';
  const faint = dark ? 'rgba(244, 244, 246, 0.2)' : 'rgba(24, 24, 27, 0.18)';
  const plum = dark ? '#d8a4ec' : '#6a005f';
  const plumSoft = dark ? 'rgba(216, 164, 236, 0.14)' : 'rgba(106, 0, 95, 0.08)';

  return (
    <AbsoluteFill
      style={{
        fontFamily: '"Inter Variable", "Noto Sans SC Variable", system-ui, sans-serif',
        color: ink,
        background: dark ? '#131218' : '#f8f7fa',
        padding: '24px 28px',
        display: 'grid',
        gridTemplateColumns: '1fr 64px 1.08fr 64px 1.12fr',
        alignItems: 'stretch',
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

      {/* COLUMN 1: Frozen White-Box Surrogate Pool (Rotating S_i vs q_i) */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: cardBg,
          borderRadius: 18,
          border: `1px solid ${border}`,
          padding: '15px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span style={{ fontSize: 10.8, fontWeight: 700, letterSpacing: '0.05em', color: plum }}>
            {zh ? '白盒替代池 (网络权重冻结)' : 'FROZEN SURROGATE POOL'}
          </span>
          <h4 style={{ margin: '2px 0 0', fontSize: 14.8, fontWeight: 720 }}>
            {zh ? '支持子集 S_i 与留一查询 q_i' : 'Support S_i & Held-Out Query q_i'}
          </h4>
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          {SURROGATES.map((model, idx) => {
            const isQuery = idx === queryIdx;
            const isIdle = idx === omittedIdx;
            return (
              <div
                key={model.name}
                style={{
                  padding: '9px 12px',
                  borderRadius: 11,
                  border: isQuery ? `1.5px solid ${plum}` : `1px solid ${border}`,
                  background: isQuery
                    ? plumSoft
                    : (dark ? 'rgba(255,255,255,0.03)' : 'rgba(24,20,38,0.025)'),
                  opacity: isIdle ? 0.42 : 1,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <strong style={{ fontSize: 12.8, display: 'block' }}>{model.name}</strong>
                  <span style={{ fontSize: 10.5, color: muted }}>{model.family}</span>
                </div>
                <span
                  style={{
                    fontSize: 10.2,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: isQuery ? plum : isIdle ? 'transparent' : (dark ? '#2e2d3a' : '#e4e2ea'),
                    color: isQuery ? (dark ? '#131218' : '#ffffff') : isIdle ? muted : ink,
                  }}
                >
                  {isQuery ? (zh ? '留一查询 q_i' : 'QUERY q_i') : isIdle ? (zh ? '轮休' : 'OMITTED') : (zh ? '支持集 S_i' : 'SUPPORT S_i')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* CONNECTORS: Surrogates -> Bi-Level Core */}
      <svg viewBox="0 0 64 530" style={{ width: '100%', height: '100%', zIndex: 2, overflow: 'visible' }} aria-hidden="true">
        {SURROGATES.map((_, idx) => {
          if (idx === omittedIdx) return null;
          const yStart = 98 + idx * 72;
          const isQuery = idx === queryIdx;
          const yEnd = isQuery ? 248 : 165;
          return (
            <path
              key={idx}
              d={`M 0 ${yStart} C 32 ${yStart}, 32 ${yEnd}, 64 ${yEnd}`}
              fill="none"
              stroke={isQuery ? plum : faint}
              strokeWidth={isQuery ? 2.4 : 1.5}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* COLUMN 2: Bi-Level Meta Update & Closed-Form Spatial Projection */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateRows: '1fr 1.12fr',
          gap: 14,
        }}
      >
        <div
          style={{
            background: cardBg,
            borderRadius: 18,
            border: `1.5px solid ${episode < 2 ? plum : border}`,
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span style={{ fontSize: 10.8, fontWeight: 700, letterSpacing: '0.05em', color: plum }}>
              {zh ? '双层元梯度合成' : 'BI-LEVEL META GRADIENT'}
            </span>
            <h4 style={{ margin: '2px 0 0', fontSize: 14.8, fontWeight: 720 }}>
              {zh ? '内层符号共识 + 外层留一回代' : 'Inner Consensus + Outer Query'}
            </h4>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ padding: '9px 11px', borderRadius: 10, background: dark ? 'rgba(255,255,255,0.035)' : 'rgba(24,20,38,0.035)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
                <strong style={{ color: ink }}>{zh ? '1. 内层 K 步共识' : '1. Inner K-step consensus'}</strong>
                <code>sign(Σ w_s ∇L_s)</code>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 11.2, color: muted }}>
                {zh ? '取符号前加权求和，抵消单架构局部高频曲率振荡' : 'Sums before sign() to cancel discordant backbone noise'}
              </p>
            </div>

            <div style={{ padding: '9px 11px', borderRadius: 10, background: plumSoft }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
                <strong style={{ color: plum }}>{zh ? `2. 外层查询 (${SURROGATES[queryIdx].name})` : `2. Outer query (${SURROGATES[queryIdx].name})`}</strong>
                <code>v_i = x_i + β sign(q_i)</code>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 11.2, color: muted }}>
                {zh ? '在候选点 x_{i,K} 求跨族梯度并回代更新本轮起点 x_i' : 'Evaluates q_i at proposal x_{i,K} and updates base x_i'}
              </p>
            </div>
          </div>
        </div>

        <div
          style={{
            background: cardBg,
            borderRadius: 18,
            border: `1.5px solid ${episode === 2 ? plum : border}`,
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <span style={{ fontSize: 10.8, fontWeight: 700, letterSpacing: '0.05em', color: plum }}>
                {zh ? '闭式空间投影算子' : 'CLOSED-FORM PROJECTION'}
              </span>
              <h4 style={{ margin: '2px 0 0', fontSize: 14.8, fontWeight: 720 }}>
                {zh ? '像素级 (ℓ₀ ≤ k, ℓ∞ ≤ ε) 算子 𝒫(v_i)' : 'Spatial Pixel Operator 𝒫(v_i)'}
              </h4>
            </div>
            <code style={{ fontSize: 11.2, fontWeight: 700, color: plum }}>#{'{p}'} ≤ k</code>
          </div>

          <div style={{ borderRadius: 11, background: dark ? 'rgba(255,255,255,0.025)' : 'rgba(24,20,34,0.025)', border: `1px solid ${border}` }}>
            <SpatialPixelCanvas frame={frame} dark={dark} />
          </div>

          <div style={{ fontSize: 11.2, color: muted, display: 'flex', justifyContent: 'space-between' }}>
            <span>{zh ? '按像素三通道净误差削减量排序' : 'Ranks pixels by clipped RGB savings'}</span>
            <strong style={{ color: ink }}>S_p = Σ [d² − (d−d̄)²]</strong>
          </div>
        </div>
      </div>

      {/* CONNECTORS: Projection -> Decision Geometry */}
      <svg viewBox="0 0 64 530" style={{ width: '100%', height: '100%', zIndex: 2, overflow: 'visible' }} aria-hidden="true">
        <line x1="32" y1="26" x2="32" y2="504" stroke={faint} strokeWidth="1.5" strokeDasharray="5 5" />
        <path d="M 0 375 C 28 375, 34 265, 64 265" fill="none" stroke={plum} strokeWidth="2.2" strokeLinecap="round" />
      </svg>

      {/* COLUMN 3: Pure Decision-Boundary Generalization Geometry (Zero Benchmark Scorebars!) */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: cardBg,
          borderRadius: 18,
          border: `1px solid ${border}`,
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span style={{ fontSize: 10.8, fontWeight: 700, letterSpacing: '0.05em', color: plum }}>
            {zh ? '跨架构决策边界几何' : 'DECISION BOUNDARY GEOMETRY'}
          </span>
          <h4 style={{ margin: '2px 0 0', fontSize: 14.8, fontWeight: 720 }}>
            {zh ? '为什么单模型稀疏步容易陷入局部褶皱' : 'Why Single-Model Sparse Steps Trap Locally'}
          </h4>
        </div>

        {/* Loss Landscape & Decision Boundary Schematic */}
        <svg viewBox="0 0 300 285" style={{ width: '100%', height: 270, overflow: 'visible' }} aria-hidden="true">
          {/* Shared Target Decision Basin */}
          <path
            d="M 24 68 C 110 72, 195 145, 272 245"
            fill="none"
            stroke={ink}
            strokeWidth="2.2"
          />
          {/* High-curvature single-surrogate boundary wiggle */}
          <path
            d="M 24 96 C 95 95, 118 32, 162 118 C 202 195, 232 215, 265 262"
            fill="none"
            stroke={muted}
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {/* Shared adversarial region shading */}
          <path
            d="M 24 68 C 110 72, 195 145, 272 245 L 278 24 L 24 24 Z"
            fill={plumSoft}
          />

          {/* Starting clean image x_i */}
          <circle cx="72" cy="198" r="5" fill={ink} />
          <text x="72" y="218" textAnchor="middle" fontSize="11" fontWeight="650" fill={ink}>
            {zh ? '起点 x_i' : 'Base x_i'}
          </text>

          {/* Single-surrogate greedy trajectory trapped in local pocket */}
          <line x1="72" y1="198" x2="128" y2="76" stroke={muted} strokeWidth="1.8" strokeDasharray="3 3" />
          <circle cx="128" cy="76" r="4.5" fill={muted} />
          <text x="126" y="58" textAnchor="middle" fontSize="10.2" fill={muted}>
            {zh ? '单模型局部过拟合点' : 'Single-model pocket'}
          </text>

          {/* SAM Meta-Consensus + Query Projected Trajectory crossing shared boundary */}
          <line x1="72" y1="198" x2="196" y2="96" stroke={plum} strokeWidth="3" strokeLinecap="round" />
          <circle cx="196" cy="96" r="11" fill={plum} opacity="0.16" />
          <circle cx="196" cy="96" r="5" fill={plum} />
          <text x="198" y="76" textAnchor="middle" fontSize="11" fontWeight="720" fill={plum}>
            {zh ? '元共识投影解 x_{i+1} = 𝒫(v_i)' : 'Meta-projected x_{i+1} = 𝒫(v_i)'}
          </text>

          <text x="272" y="44" textAnchor="end" fontSize="10.5" fontWeight="680" fill={plum}>
            {zh ? '跨架构公共翻转域' : 'Shared transfer basin'}
          </text>
          <text x="24" y="256" fontSize="10.2" fill={muted}>
            {zh ? '虚线：单一源模型局部高曲率边界' : 'Dashed: single-surrogate boundary'}
          </text>
          <text x="24" y="274" fontSize="10.2" fill={ink}>
            {zh ? '实线：未知黑盒架构共享语义边界' : 'Solid: unseen target semantic boundary'}
          </text>
        </svg>

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 10,
            background: plumSoft,
            fontSize: 11.5,
            lineHeight: 1.48,
            color: ink,
          }}
        >
          {zh
            ? '留一查询步过滤掉仅对源模型生效的局部褶皱，将 k 个稀疏像素推入跨架构公共翻转域。'
            : 'Held-out query feedback filters out source-only pockets, steering the k sparse pixels into the shared transfer basin.'}
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function SamDiagram() {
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
      id="handoff-figure"
      eyebrow={{
        en: 'SAM · Bi-Level Meta-Consensus & Spatial Pixel Projection',
        zh: 'SAM · 双层元学习符号共识与空间像素级闭式投影',
      }}
      captionLead={{
        en: 'Escaping single-backbone curvature traps under a strict k-pixel budget.',
        zh: '在严格 k 像素预算下跳出单一骨干网的局部高曲率陷阱。',
      }}
      captionBody={{
        en: 'Frozen surrogates rotate between inner pre-sign gradient consensus and outer held-out query verification, while closed-form spatial projection 𝒫(v_i) reallocates the k pixel slots toward directions that cross shared decision boundaries.',
        zh: '冻结权重的替代模型池在内层符号共识与外层留一查询之间动态轮换，配合空间像素级闭式投影算子 𝒫(v_i) 每轮重分配 k 个像素位置，迫使扰动越过跨架构共享决策边界。',
      }}
      acts={ACTS}
      durationInFrames={300}
      fps={30}
      width={1120}
      height={560}
      defaultReducedFrame={255}
      component={SamComposition}
      inputProps={{ dark, zh, hasWebGL }}
    />
  );
}
