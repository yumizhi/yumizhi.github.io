'use client';

import { useEffect, useRef } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GrainGradient } from '@paper-design/shaders-react';
import { useLanguage } from '../language';
import { RemotionStage, useCompositionAppearance, type RemotionAct } from '../remotion-stage';

const SURROGATES = [
  { name: 'VGG19', family: 'Plain Conv' },
  { name: 'VGG16', family: 'Plain Conv' },
  { name: 'ResNet101', family: 'Residual' },
  { name: 'ResNet152', family: 'Residual' },
  { name: 'DenseNet201', family: 'Dense Skip' },
  { name: 'DenseNet169', family: 'Dense Skip' },
] as const;

const TARGETS = [
  { name: 'ResNet50', sa: 64.3, sam: 88.1 },
  { name: 'DenseNet161', sa: 68.2, sam: 91.5 },
  { name: 'ResNeXt50', sa: 67.2, sam: 88.5 },
  { name: 'GoogleNet', sa: 73.8, sam: 86.6 },
  { name: 'MobileNetV2', sa: 67.3, sam: 79.4 },
  { name: 'MnasNet1.0', sa: 69.8, sam: 78.8 },
] as const;

const ACTS: readonly RemotionAct[] = [
  {
    id: 'ep1',
    frame: 0,
    endFrame: 99,
    label: { en: 'Episode 1 · Query ResNet152', zh: '第 1 轮 · 留一查询 ResNet152' },
    summary: {
      en: '4 support surrogates cancel conflicting sign noise; held-out ResNet152 validates cross-family direction',
      zh: '4 个支持模型加权抵消单架构高频梯度噪声，留出的 ResNet152 检验跨残差族泛化梯度',
    },
  },
  {
    id: 'ep2',
    frame: 100,
    endFrame: 199,
    label: { en: 'Episode 2 · Query DenseNet201', zh: '第 2 轮 · 留一查询 DenseNet201' },
    summary: {
      en: 'Roles rotate with frozen weights: DenseNet201 becomes outer query before exact k-pixel projection',
      zh: '分类器权重全程冻结并轮换角色：DenseNet201 接任外层查询，随后执行闭式 k 像素投影',
    },
  },
  {
    id: 'transfer',
    frame: 200,
    endFrame: 299,
    label: { en: 'Closed-Form Projection & Transfer', zh: '闭式投影与黑盒迁移评估' },
    summary: {
      en: 'Retains top-50 pixels maximizing squared-error savings S_i, lifting 6 unseen black-box targets to 85.5%',
      zh: '按像素级平方误差削减量 S_i 闭式保留前 50 个像素，6 个未知黑盒目标平均成功率跃升至 85.5%',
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

    // Subtle spatial grid
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.07)' : 'rgba(24,20,38,0.07)';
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

    // Top-k spatial pixel constellation (50 pixels)
    for (let i = 0; i < 28; i++) {
      const angle = i * 2.39996 + frame * 0.012;
      const rad = 12 + Math.sqrt(i / 28) * 44;
      const px = W / 2 + Math.cos(angle) * rad * 1.45;
      const py = H / 2 + Math.sin(angle) * rad * 0.92;
      const keep = i < 18;
      ctx.fillStyle = keep
        ? (dark ? '#e879f9' : '#7e22ce')
        : (dark ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.28)');
      ctx.beginPath();
      ctx.arc(px, py, keep ? 3.3 : 1.8, 0, Math.PI * 2);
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
  const { fps } = useVideoConfig();

  const episode = frame < 100 ? 0 : frame < 200 ? 1 : 2;
  const localFrame = frame % 100;
  const queryIdx = episode === 0 ? 3 : episode === 1 ? 4 : 2;
  const omittedIdx = (queryIdx + 2) % 6;

  const transferSpring = spring({
    frame: Math.max(0, frame - 185),
    fps,
    config: { damping: 16, stiffness: 95 },
  });

  const pulseOffset = (localFrame / 100) * 100;
  const cardBg = dark ? 'rgba(22, 20, 32, 0.8)' : 'rgba(255, 255, 255, 0.86)';
  const border = dark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(106, 0, 95, 0.12)';
  const ink = dark ? '#f8fafc' : '#181523';
  const muted = dark ? 'rgba(226, 232, 240, 0.7)' : 'rgba(55, 48, 74, 0.72)';
  const accent = dark ? '#e879f9' : '#7e22ce';
  const indigo = dark ? '#818cf8' : '#4f46e5';

  return (
    <AbsoluteFill
      style={{
        fontFamily: '"Inter Variable", "Noto Sans SC Variable", system-ui, sans-serif',
        color: ink,
        background: dark
          ? 'radial-gradient(circle at 50% 24%, #27193c 0%, #12111b 58%, #0d0c14 100%)'
          : 'radial-gradient(circle at 50% 24%, #f4ebff 0%, #f8f7fc 58%, #f1eef8 100%)',
        padding: '24px 28px',
        display: 'grid',
        lineHeight: 1.3,
        gridTemplateRows: 'minmax(0, 1fr)',
        gridTemplateColumns: '1fr 74px 1.05fr 74px 1.15fr',
        alignItems: 'stretch',
        overflow: 'hidden',
      }}
    >
      {hasWebGL && (
        <div style={{ position: 'absolute', inset: 0, opacity: dark ? 0.32 : 0.4, pointerEvents: 'none' }}>
          <GrainGradient
            style={{ width: '100%', height: '100%' }}
            colorBack={dark ? '#0e0d16' : '#faf8fd'}
            colors={dark ? ['#581c87', '#3730a3', '#86198f', '#1e1b4b'] : ['#e9d5ff', '#e0e7ff', '#fae8ff', '#ede9fe']}
            softness={0.8}
            intensity={0.35}
            noise={0.14}
            speed={0}
            frame={frame * 0.55}
          />
        </div>
      )}

      {/* COLUMN 1: 6 Frozen White-Box Surrogate Models */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: cardBg,
          backdropFilter: 'blur(16px)',
          borderRadius: 20,
          border: `1px solid ${border}`,
          padding: '15px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 12px 32px -14px rgba(15, 12, 28, 0.14)',
        }}
      >
        <div>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: indigo }}>
            {zh ? '白盒替代池 (权重冻结)' : 'FROZEN SURROGATE POOL'}
          </span>
          <h4 style={{ margin: '2px 0 0', fontSize: 15, fontWeight: 750 }}>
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
                  borderRadius: 12,
                  border: isQuery
                    ? `1.8px solid ${accent}`
                    : `1px solid ${isIdle ? 'transparent' : border}`,
                  background: isQuery
                    ? (dark ? 'rgba(217, 70, 239, 0.18)' : 'rgba(147, 51, 234, 0.11)')
                    : isIdle
                      ? (dark ? 'rgba(255,255,255,0.025)' : 'rgba(24,20,38,0.03)')
                      : (dark ? 'rgba(99, 102, 241, 0.12)' : 'rgba(79, 70, 229, 0.06)'),
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: isQuery ? `0 6px 18px -6px ${dark ? 'rgba(232,121,249,0.45)' : 'rgba(126,34,206,0.25)'}` : 'none',
                }}
              >
                <div>
                  <strong style={{ fontSize: 13, display: 'block' }}>{model.name}</strong>
                  <span style={{ fontSize: 10.5, color: muted }}>{model.family}</span>
                </div>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 750,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: isQuery ? accent : isIdle ? 'transparent' : indigo,
                    color: isIdle ? muted : dark ? '#181523' : '#ffffff',
                  }}
                >
                  {isQuery ? (zh ? '外层查询' : 'QUERY') : isIdle ? (zh ? '轮休' : 'IDLE') : (zh ? '内层支持' : 'SUPPORT')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ANIMATED BEAMS: Surrogates -> Meta Core */}
      <svg viewBox="0 0 74 530" style={{ minHeight: 0, width: '100%', height: '100%', zIndex: 2, overflow: 'visible' }} aria-hidden="true">
        <defs>
          <linearGradient id="sam-support-beam" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={indigo} stopOpacity="0.15" />
            <stop offset={`${pulseOffset}%`} stopColor={indigo} stopOpacity="0.95" />
            <stop offset="100%" stopColor={indigo} stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="sam-query-beam" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.2" />
            <stop offset={`${pulseOffset}%`} stopColor={accent} stopOpacity="1" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {SURROGATES.map((_, idx) => {
          if (idx === omittedIdx) return null;
          const yStart = 98 + idx * 72;
          const isQuery = idx === queryIdx;
          const yEnd = isQuery ? 255 : 168;
          return (
            <path
              key={idx}
              d={`M 0 ${yStart} C 36 ${yStart}, 38 ${yEnd}, 74 ${yEnd}`}
              fill="none"
              stroke={isQuery ? 'url(#sam-query-beam)' : 'url(#sam-support-beam)'}
              strokeWidth={isQuery ? 3.2 : 2}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* COLUMN 2: Meta-Consensus Core & Closed-Form Spatial Projection */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateRows: '1fr 1.12fr',
          gap: 14,
        }}
      >
        {/* Top Core: Inner Support Consensus + Outer Query Check */}
        <div
          style={{
            background: cardBg,
            backdropFilter: 'blur(16px)',
            borderRadius: 20,
            border: `1.5px solid ${episode < 2 ? accent : border}`,
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 12px 32px -14px rgba(15, 12, 28, 0.14)',
          }}
        >
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: accent }}>
              {zh ? '双层元梯度合成' : 'BI-LEVEL META UPDATE'}
            </span>
            <h4 style={{ margin: '2px 0 0', fontSize: 15, fontWeight: 750 }}>
              {zh ? '符号共识消噪 + 留一跨族校验' : 'Sign Consensus + Query Step'}
            </h4>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ padding: '9px 11px', borderRadius: 11, background: dark ? 'rgba(99,102,241,0.12)' : 'rgba(79,70,229,0.07)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
                <strong style={{ color: indigo }}>{zh ? '内层 K 步共识' : 'Inner K-step consensus'}</strong>
                <code>sign(Σ w_s ∇L_s)</code>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 11.5, color: muted }}>
                {zh ? '正负冲突梯度相消，提取共享脆弱方向' : 'Cancels conflicting model-specific curvature'}
              </p>
            </div>

            <div style={{ padding: '9px 11px', borderRadius: 11, background: dark ? 'rgba(217,70,239,0.14)' : 'rgba(147,51,234,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
                <strong style={{ color: accent }}>{zh ? `外层查询 (${SURROGATES[queryIdx].name})` : `Outer query (${SURROGATES[queryIdx].name})`}</strong>
                <code>v_i = x_i + β sign(q_i)</code>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 11.5, color: muted }}>
                {zh ? '在未参与内层的架构上检验迁移梯度' : 'Tests generalization on held-out backbone'}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Core: Exact Closed-Form (l0, l_inf) Spatial Aperture */}
        <div
          style={{
            background: cardBg,
            backdropFilter: 'blur(16px)',
            borderRadius: 20,
            border: `1.5px solid ${episode === 2 ? accent : border}`,
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 12px 32px -14px rgba(15, 12, 28, 0.14)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: accent }}>
                {zh ? '精确闭式空间投影' : 'EXACT SPATIAL PROJECTION'}
              </span>
              <h4 style={{ margin: '2px 0 0', fontSize: 15, fontWeight: 750 }}>
                {zh ? '像素级 (ℓ₀ ≤ k, ℓ∞ ≤ ε) 裁剪' : 'Top-k Pixel Savings P(v_i)'}
              </h4>
            </div>
            <code style={{ fontSize: 11.5, fontWeight: 750, color: accent }}>k = 50 px</code>
          </div>

          <div style={{ borderRadius: 12, background: dark ? 'rgba(255,255,255,0.03)' : 'rgba(106,0,95,0.04)', border: `1px solid ${border}` }}>
            <SpatialPixelCanvas frame={frame} dark={dark} />
          </div>

          <div style={{ fontSize: 11.5, color: muted, display: 'flex', justifyContent: 'space-between' }}>
            <span>{zh ? '单像素三通道共享 1 个名额' : 'RGB channels share 1 pixel slot'}</span>
            <strong style={{ color: ink }}>max Σ S_i</strong>
          </div>
        </div>
      </div>

      {/* ANIMATED BEAMS: Projection Aperture -> 6 Unseen Black-Box Targets */}
      <svg viewBox="0 0 74 530" style={{ minHeight: 0, width: '100%', height: '100%', zIndex: 2, overflow: 'visible' }} aria-hidden="true">
        <defs>
          <linearGradient id="sam-transfer-beam" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.25" />
            <stop offset={`${(pulseOffset + 35) % 100}%`} stopColor="#10b981" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        {/* Zero-feedback black-box barrier line */}
        <line x1="37" y1="26" x2="37" y2="504" stroke={muted} strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="5 5" />
        {TARGETS.map((_, idx) => {
          const yEnd = 96 + idx * 72;
          return (
            <path
              key={idx}
              d={`M 0 380 C 34 380, 40 ${yEnd}, 74 ${yEnd}`}
              fill="none"
              stroke="url(#sam-transfer-beam)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* COLUMN 3: 6 Unseen Black-Box Target Classifiers (Zero Gradient Feedback) */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          background: cardBg,
          backdropFilter: 'blur(16px)',
          borderRadius: 20,
          border: `1px solid ${border}`,
          padding: '15px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 12px 32px -14px rgba(15, 12, 28, 0.14)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: dark ? '#34d399' : '#065f46' }}>
              {zh ? '零梯度反馈 · 独立黑盒评估' : 'ZERO FEEDBACK · UNSEEN TARGETS'}
            </span>
            <h4 style={{ margin: '2px 0 0', fontSize: 15, fontWeight: 750 }}>
              {zh ? '6 种未知架构迁移成功率' : '6 Unseen Black-Box Classifiers'}
            </h4>
          </div>
          <strong style={{ fontSize: 12.5, fontFamily: 'ui-monospace, monospace', whiteSpace: 'nowrap', flexShrink: 0, color: dark ? '#34d399' : '#065f46' }}>
            85.5% avg
          </strong>
        </div>

        <div style={{ display: 'grid', gap: 9 }}>
          {TARGETS.map(target => {
            const lift = interpolate(episode === 2 ? transferSpring : 0.78, [0, 1], [target.sa, target.sam]);
            const gain = +(target.sam - target.sa).toFixed(1);
            return (
              <div
                key={target.name}
                style={{
                  padding: '8px 11px',
                  borderRadius: 11,
                  background: dark ? 'rgba(255,255,255,0.035)' : 'rgba(24,20,38,0.035)',
                  border: `1px solid ${border}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                  <strong>{target.name}</strong>
                  <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11.5 }}>
                    <span style={{ color: muted }}>{target.sa}% → </span>
                    <strong style={{ color: dark ? '#34d399' : '#047857' }}>{lift.toFixed(1)}%</strong>
                    <span style={{ color: accent, marginLeft: 5 }}>(+{gain})</span>
                  </span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: dark ? 'rgba(255,255,255,0.08)' : 'rgba(24,20,38,0.08)', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${target.sa}%`, background: 'rgba(148,163,184,0.45)', borderRadius: 999 }} />
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${lift}%`, background: `linear-gradient(90deg, ${indigo}, ${accent}, #10b981)`, borderRadius: 999, opacity: 0.9 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function SamDiagram() {
  const { dark, hasWebGL } = useCompositionAppearance();
  const { language } = useLanguage();
  const zh = language === 'zh';

  return (
    <RemotionStage
      id="handoff-figure"
      eyebrow={{
        en: 'SAM · Episodic Meta-Learning & Spatial Pixel Projection',
        zh: 'SAM · 多替代模型元学习共识与空间像素级闭式投影',
      }}
      captionLead={{
        en: 'Cross-architecture sparse transfer without touching target weights.',
        zh: '零黑盒梯度交互下的跨架构稀疏迁移。',
      }}
      captionBody={{
        en: 'Frozen white-box surrogates rotate between inner sign-consensus and held-out query verification before closed-form (ℓ₀, ℓ∞) pixel projection, raising average transfer success across six unseen classifiers from 68.4% to 85.5%.',
        zh: '白盒替代池在冻结参数下轮换承担内层符号共识与外层留一查询校验，配合精确的空间像素级 (ℓ₀, ℓ∞) 闭式投影，在六个完全未知的黑盒分类器上将平均迁移率由 68.4% 提升至 85.5%。',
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
