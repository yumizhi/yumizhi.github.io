'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Localized, useLanguage } from '../language';
import '../editorial-diagrams.css';
import './process.css';

const phases = [
  {
    key: 'noise',
    label: { en: 'Layout (T → τ)', zh: '构图建立 (T → τ)' },
    note: {
      en: 'Standard CFG sampling establishes coarse scene layout from z_T to step τ without altering initial noise.',
      zh: '从初始噪声到第 τ 步采用标准文本引导，让主体朝向与空间构图自然成形，不提前扰动初始噪声。',
    },
  },
  {
    key: 'write',
    label: { en: 'Fourier write (τ)', zh: '频域注入 (τ)' },
    note: {
      en: 'At intermediate step τ, selected conjugate-symmetric Fourier ring coefficients are replaced with the learned pattern W.',
      zh: '在中间步 τ，将潜变量傅里叶谱中掩码 M 选定的共轭对称环带替换为联合学得的水印图样 W。',
    },
  },
  {
    key: 'guide',
    label: { en: 'Orthogonal guidance', zh: '正交引导 (τ → 0)' },
    note: {
      en: 'Each subsequent step removes the watermark component aligned with recent text subspace Bₜ and scales the orthogonal remainder by ηₜ.',
      zh: '后续每一步先剔除水印更新中与近期文本子空间 Bₜ 重合的冲突分量，再按轨迹自适应预算 ηₜ 缩放正交残差。',
    },
  },
  {
    key: 'invert',
    label: { en: 'Partial inversion', zh: '空提示词反演' },
    note: {
      en: 'Verification runs null-prompt DDIM inversion from the received image x′ back to step τ and measures masked spectral distance.',
      zh: '验证阶段无需原提示词或参照图，直接对收到的图像执行空提示词部分反演至第 τ 步，比对掩码内频谱距离。',
    },
  },
] as const;

const genPath = 'M 36 160 C 92 162 126 140 168 126 L 168 82 C 234 76 276 132 344 104 S 416 74 456 62';
const refPath = 'M 36 160 C 92 162 126 140 168 126 C 228 102 276 144 344 116 S 416 78 456 62';
const invPath = 'M 456 62 C 412 80 384 118 344 122 S 232 90 168 82';
const stageStops = [0.22, 0.36, 1, 1];

export function TideProcess() {
  const figure = useRef<HTMLElement>(null);
  const playback = useRef<ReturnType<typeof animate> | null>(null);
  const mode = useRef<'generate' | 'read' | null>(null);
  const pausedByReader = useRef(false);
  const onScreen = useRef(true);
  const generateProgress = useMotionValue(0.36);
  const readProgress = useMotionValue(0);

  const [stage, setStage] = useState(0);
  const [angleDeg, setAngleDeg] = useState(38);
  const [run, setRun] = useState<'generate' | 'read' | null>(null);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const { language } = useLanguage();

  const active = phases[stage];
  const reading = stage === 3;

  // Interactive vector projection math in right panel
  const rad = (angleDeg * Math.PI) / 180;
  const vecLen = 112;
  const ox = 56;
  const oy = 152;
  const rawX = ox + Math.cos(rad) * vecLen;
  const rawY = oy - Math.sin(rad) * vecLen;
  const conflictRatio = Math.cos(rad);
  const keptRatio = Math.sin(rad);
  const budgetScale = Math.max(0.18, (1 - conflictRatio) * 0.92 + 0.16);
  const scaledEndY = oy - Math.sin(rad) * vecLen * budgetScale;

  useMotionValueEvent(generateProgress, 'change', value => {
    if (mode.current === 'generate') {
      setStage(value < 0.28 ? 0 : value < 0.42 ? 1 : 2);
    }
  });

  useEffect(() => {
    generateProgress.jump(stageStops[0]);
    const node = figure.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      if (entry.isIntersecting && !pausedByReader.current) playback.current?.play();
      else playback.current?.pause();
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      playback.current?.stop();
    };
  }, [generateProgress]);

  useEffect(() => {
    if (!reduced || !mode.current) return;
    const end = mode.current === 'read' ? 3 : 2;
    mode.current = null;
    playback.current?.stop();
    playback.current = null;
    generateProgress.jump(1);
    readProgress.jump(end === 3 ? 1 : 0);
    setStage(end);
    setRun(null);
  }, [reduced, generateProgress, readProgress]);

  function selectStage(index: number) {
    playback.current?.stop();
    playback.current = null;
    mode.current = null;
    pausedByReader.current = false;
    setPaused(false);
    setRun(null);
    setStage(index);
    generateProgress.jump(stageStops[index]);
    readProgress.jump(index === 3 ? 1 : 0);
  }

  function play(direction: 'generate' | 'read') {
    selectStage(direction === 'read' ? 3 : reduced ? 2 : 0);
    if (reduced) return;
    mode.current = direction;
    setRun(direction);
    const progress = direction === 'read' ? readProgress : generateProgress;
    progress.jump(0);
    playback.current = animate(progress, 1, {
      duration: direction === 'read' ? 1.5 : 3.0,
      ease: 'linear',
      onComplete: () => {
        mode.current = null;
        playback.current = null;
        setRun(null);
      },
    });
    if (!onScreen.current) playback.current.pause();
  }

  function togglePause() {
    const next = !pausedByReader.current;
    pausedByReader.current = next;
    setPaused(next);
    if (next) playback.current?.pause();
    else if (onScreen.current) playback.current?.play();
  }

  return (
    <figure id="trajectory-figure" ref={figure} className="ed-figure tide-process">
      <div className="ed-stage">
        <div className="ed-toolbar">
          <div className="ed-tabs" role="group" aria-label={language === 'zh' ? '采样与反演阶段' : 'Sampling and inversion stages'}>
            {phases.map((phase, index) => (
              <button
                key={phase.key}
                type="button"
                className="ed-tab"
                aria-pressed={index === stage}
                onClick={() => selectStage(index)}
              >
                <Localized {...phase.label} />
              </button>
            ))}
          </div>
          <div className="tide-play-actions" role="group" aria-label={language === 'zh' ? '播放示意过程' : 'Play the illustration'}>
            {run && (
              <button type="button" className="ed-action-btn" onClick={togglePause}>
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                {paused ? <Localized en="Resume" zh="继续" /> : <Localized en="Pause" zh="暂停" />}
              </button>
            )}
            <button type="button" className="ed-action-btn" onClick={() => play('generate')}>
              <Play size={13} aria-hidden="true" />
              <Localized en="Generate" zh="生成轨迹" />
            </button>
            <button type="button" className="ed-action-btn" onClick={() => play('read')}>
              <RotateCcw size={13} aria-hidden="true" />
              <Localized en="Read back" zh="部分反演" />
            </button>
          </div>
        </div>

        <div id="timing-study" className="tide-dual-canvas">
          {/* Left: Denoising trajectory & Fourier ring write */}
          <svg className="ed-svg tide-traj-svg" viewBox="0 0 490 202" aria-label={language === 'zh' ? '扩散采样与反演轨迹' : 'Diffusion sampling and partial inversion trajectory'}>
            {/* Clean baseline hairlines */}
            <line x1="36" y1="176" x2="462" y2="176" stroke="var(--ed-hairline)" strokeWidth="1" />
            <line x1="168" y1="26" x2="168" y2="176" stroke="var(--ed-hairline)" strokeDasharray="3 4" strokeWidth="1" />

            {/* Unmarked clean reference trajectory */}
            <path d={refPath} fill="none" stroke="var(--ed-wire)" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.72" />

            {/* Marked trajectory track + animated progress */}
            <path d={genPath} fill="none" stroke="var(--ed-plum-stroke)" strokeWidth="1.8" opacity="0.35" />
            <motion.path d={genPath} fill="none" stroke="var(--ed-accent)" strokeWidth="2.2" style={{ pathLength: generateProgress }} />

            {/* Null-prompt partial inversion arc */}
            {reading && (
              <motion.path
                d={invPath}
                fill="none"
                stroke="var(--ed-blue-ink)"
                strokeWidth="1.8"
                strokeDasharray="5 4"
                style={{ pathLength: readProgress }}
              />
            )}

            {/* Concentric Fourier watermark ring at step tau */}
            <g opacity={stage === 1 || reading ? 1 : 0.48}>
              <circle cx="168" cy="82" r="22" fill="var(--ed-plum-bg)" stroke="var(--ed-accent)" strokeWidth="1.2" />
              <circle cx="168" cy="82" r="13" fill="none" stroke="var(--ed-accent)" strokeWidth="1.1" strokeDasharray="2.5 2.5" />
              <circle cx="168" cy="82" r="4" fill="var(--ed-accent)" />
            </g>

            {/* Start / End trajectory anchors */}
            <circle cx="36" cy="160" r="4.5" fill="var(--background)" stroke="var(--ed-ink)" strokeWidth="1.6" />
            <circle cx="456" cy="62" r="4.5" fill="var(--background)" stroke="var(--ed-accent)" strokeWidth="1.8" />

            {/* Annotations */}
            <text x="168" y="42" textAnchor="middle" fontSize="11.5" className="svg-mono svg-muted">
              (1 − M) ⊙ Z_τ + M ⊙ W
            </text>
            <text x="36" y="194" textAnchor="middle" fontSize="12" className="svg-mono svg-muted">z_T</text>
            <text x="168" y="194" textAnchor="middle" fontSize="12" className="svg-mono svg-muted">step τ</text>
            <text x="456" y="194" textAnchor="middle" fontSize="12" className="svg-mono svg-muted">x_0</text>
            <text x="292" y="152" textAnchor="middle" fontSize="11" className="svg-muted">
              {language === 'zh' ? '虚线：无水印参照轨迹' : 'dashed: unwatermarked reference'}
            </text>
            {reading && (
              <text x="318" y="64" textAnchor="middle" fontSize="11" fill="var(--ed-blue-ink)">
                {language === 'zh' ? '空提示词反演 x′ → ẑ_τ' : 'null-prompt inversion x′ → ẑ_τ'}
              </text>
            )}
          </svg>

          {/* Right: Live geometric orthogonal subspace projection */}
          <svg className="ed-svg tide-vec-svg" viewBox="0 0 264 202" aria-label={language === 'zh' ? '文本子空间正交投影几何示意' : 'Orthogonal projection onto local text subspace'}>
            {/* Subtle tinted text subspace plane */}
            <polygon points="22,168 206,168 242,138 58,138" fill="var(--ed-blue-bg)" />

            {/* Text guidance axis B_t */}
            <line x1={ox} y1={oy} x2="218" y2={oy} stroke="var(--ed-blue-ink)" strokeWidth="1.8" />
            <path d="M 212 148 L 220 152 L 212 156" fill="none" stroke="var(--ed-blue-ink)" strokeWidth="1.6" />

            {/* Discarded conflict projection along B_t */}
            <line x1={ox} y1={oy} x2={rawX} y2={oy} stroke="var(--ed-warm-ink)" strokeWidth="2.4" opacity="0.65" />
            {/* Cross marker showing conflict removal */}
            <g transform={`translate(${(ox + rawX) / 2}, ${oy})`}>
              <line x1="-4.5" y1="-4.5" x2="4.5" y2="4.5" stroke="var(--ed-warm-ink)" strokeWidth="1.8" />
              <line x1="4.5" y1="-4.5" x2="-4.5" y2="4.5" stroke="var(--ed-warm-ink)" strokeWidth="1.8" />
            </g>

            {/* Construction guides */}
            <line x1={rawX} y1={rawY} x2={rawX} y2={oy} stroke="var(--ed-wire)" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={ox} y1={rawY} x2={rawX} y2={rawY} stroke="var(--ed-wire)" strokeWidth="1" strokeDasharray="3 3" />

            {/* Right-angle marker */}
            <path d={`M ${ox} ${oy - 10} H ${ox + 10} V ${oy}`} fill="none" stroke="var(--ed-blue-ink)" strokeWidth="1.1" />

            {/* Raw watermark residual Delta_wm */}
            <line x1={ox} y1={oy} x2={rawX} y2={rawY} stroke="var(--ed-warm-ink)" strokeWidth="1.8" />
            <circle cx={rawX} cy={rawY} r="3" fill="var(--ed-warm-ink)" />

            {/* Full orthogonal component (ghost) + adaptive scaled update eta_t * Delta_perp */}
            <line x1={ox} y1={oy} x2={ox} y2={rawY} stroke="var(--ed-sage-stroke)" strokeWidth="1.4" strokeDasharray="3 3" />
            <line x1={ox} y1={oy} x2={ox} y2={scaledEndY} stroke="var(--ed-sage-ink)" strokeWidth="2.6" />
            <path d={`M ${ox - 4} ${scaledEndY + 7} L ${ox} ${scaledEndY - 1} L ${ox + 4} ${scaledEndY + 7}`} fill="none" stroke="var(--ed-sage-ink)" strokeWidth="1.8" />

            {/* Crisp mathematical labels */}
            <text x={rawX + 6} y={rawY - 4} fontSize="12" className="svg-serif" fill="var(--ed-warm-ink)">Δ_wm</text>
            <text x={ox - 6} textAnchor="end" y={Math.max(24, scaledEndY - 6)} fontSize="12" className="svg-serif" fill="var(--ed-sage-ink)">ηₜ Δ⊥</text>
            <text x="218" y="142" textAnchor="end" fontSize="12" className="svg-serif" fill="var(--ed-blue-ink)">Δ_txt ∈ Bₜ</text>
            <text x={Math.max(70, (ox + rawX) / 2)} y="185" textAnchor="middle" fontSize="11" className="svg-mono svg-muted">
              Π_B(Δ_wm) removed
            </text>
          </svg>
        </div>

        <div className="ed-controls-row">
          <p className="tide-stage-note"><Localized {...active.note} /></p>
          <label className="ed-slider-field">
            <span><Localized en="Subspace angle" zh="夹角" /></span>
            <input
              type="range"
              min="12"
              max="84"
              step="1"
              value={angleDeg}
              onChange={e => setAngleDeg(Number(e.target.value))}
              aria-label={language === 'zh' ? '调整水印与文本子空间夹角' : 'Adjust angle between watermark and text subspace'}
            />
            <strong>{angleDeg}°</strong>
          </label>
          <span className="ed-readout" aria-live="polite">
            cₜ = {conflictRatio.toFixed(2)} · ⊥ = {keptRatio.toFixed(2)}
          </span>
        </div>
      </div>
      <figcaption>
        <strong><Localized en="Trajectory & subspace geometry." zh="采样轨迹与正交子空间几何。" /></strong>{' '}
        <Localized
          en="Drag the angle slider to see how overlap cₜ with recent text guidance Bₜ is projected out before scaling the surviving orthogonal update."
          zh="拖动夹角滑块可观察与近期文本子空间 Bₜ 的重合分量 cₜ 如何被投影剔除，仅保留正交方向进入去噪更新。"
        />
      </figcaption>
    </figure>
  );
}
