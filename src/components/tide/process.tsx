'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Localized, useLanguage } from '../language';
import './process.css';

const phases = [
  { interval: 'T → τ', en: 'Layout trajectory', zh: '布局轨迹', note: { en: 'The marked and unmarked runs start from the same noise.', zh: '有水印和无水印两路采样从同一份噪声出发。' } },
  { interval: 'τ', en: 'Mid-step Fourier write', zh: '中途频域写入', note: { en: 'At step τ, selected Fourier coefficients are replaced with the learned pattern.', zh: '在 τ 步，用学到的图样替换选定的傅里叶系数。' } },
  { interval: 'τ → 0', en: 'Orthogonal guidance', zh: '正交引导', note: { en: 'Later updates retain the watermark component orthogonal to recent text directions, with a budget that adapts to the trajectory.', zh: '后续更新只保留与近期文本引导正交的水印分量，再按轨迹变化分配权重。' } },
  { interval: '0 → τ', en: 'Null-prompt inversion', zh: '空提示词反演', note: { en: 'Starting from the finished image, partial inversion returns to τ to read the marked frequency band.', zh: '从成图出发，用空提示词部分反演至 τ 步，读取写有水印的频带。' } },
];
const generation = 'M 32 148 C 82 150 110 129 157 116 L 157 80 C 225 76 262 132 337 106 S 418 76 468 61';
const inversion = 'M 468 61 C 413 79 390 117 337 122 S 223 87 157 80';
const positions = [0, .34, 1, 1];

export function TideProcess() {
  const revealId = useId();
  const figure = useRef<HTMLElement>(null);
  const playback = useRef<ReturnType<typeof animate> | null>(null);
  const mode = useRef<'generate' | 'read' | null>(null);
  const pausedByReader = useRef(false);
  const onScreen = useRef(true);
  const generateProgress = useMotionValue(0);
  const readProgress = useMotionValue(0);
  const [stage, setStage] = useState(0);
  const [run, setRun] = useState<'generate' | 'read' | null>(null);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const { language } = useLanguage();
  const active = phases[stage];
  const reading = stage === 3;

  useMotionValueEvent(generateProgress, 'change', value => {
    if (mode.current === 'generate') setStage(value < .29 ? 0 : value < .42 ? 1 : 2);
  });

  useEffect(() => {
    const node = figure.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      if (entry.isIntersecting && !pausedByReader.current) playback.current?.play();
      else playback.current?.pause();
    });
    observer.observe(node);
    return () => { observer.disconnect(); playback.current?.stop(); };
  }, []);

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
    generateProgress.jump(positions[index]);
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
      duration: direction === 'read' ? 1.6 : 3.2, ease: 'linear',
      onComplete: () => { mode.current = null; playback.current = null; setRun(null); },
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

  return <figure id="trajectory-figure" ref={figure} className="tide-process">
    <div className="tide-process-card">
      <div className="tide-process-stages" role="group" aria-label={language === 'zh' ? '采样与反演阶段' : 'Sampling and inversion stages'}>
        {phases.map((phase, index) => <button type="button" key={phase.en} aria-pressed={index === stage}
          onClick={() => selectStage(index)}>
          <span className="process-index">0{index + 1}</span>
          <strong>{phase[language]}</strong>
          <span className="process-symbol" aria-hidden="true">{phase.interval}</span>
        </button>)}
      </div>
      <div id="timing-study" className="tide-process-body">
        <svg className="tide-process-diagram" viewBox="0 0 500 185" aria-hidden="true">
          <path className="process-grid" d="M 32 33 H 468 M 32 72 H 468 M 32 111 H 468 M 32 150 H 468 M 32 22 V 165 M 157 22 V 165 M 313 22 V 165 M 468 22 V 165"/>
          <path className="process-reference" d="M 32 148 C 82 150 110 129 157 116 C 217 92 260 141 337 116 S 418 77 468 61"/>
          <path className="process-track" d={generation} />
          <motion.path className="process-ink" d={generation} style={{ pathLength: generateProgress }} />
          <circle className="process-node" cx="32" cy="148" r="5" />
          <circle className="process-node" cx="468" cy="61" r="5" />
          <circle className="process-ring" cx="157" cy="80" r="17" data-active={stage === 1 || reading} />
          <circle className="process-ring" cx="157" cy="80" r="10" data-active={stage === 1 || reading} />
          <circle className="process-node" cx="157" cy="80" r="4" />
          {stage === 2 && <path className="process-guidance" d="M337 106 l30 -15 m-30 15 l-11 -23 m11 23 l-4 -7 l7 -4" />}
          {reading && <>
            <defs><mask id={revealId}>
              <motion.path d={inversion} stroke="white" style={{ pathLength: readProgress, strokeWidth: 5 }} />
            </mask></defs>
            <path className="process-invert" d={inversion} mask={`url(#${revealId})`} />
          </>}
          <text x="27" y="175">z<tspan baselineShift="sub" fontSize="8">T</tspan></text>
          <text x="153" y="175">{reading ? "ẑτ" : "zτ"}</text>
          <text x="148" y="38">(1−M)⊙Zτ + M⊙W</text>
          <text x="462" y="175">x<tspan baselineShift="sub" fontSize="8">0</tspan></text>
        </svg>
        <svg className="projection-plane" viewBox="0 0 276 175" role="img" aria-label={language === 'en' ? 'Orthogonal projection of the watermark residual' : '水印残差的正交投影'}>
          <polygon points="12,136 195,136 245,106 62,106" fill="var(--plane-fill)" />
          <path d="M50 119 H213 l-8 -4 m8 4 l-8 4" className="text-direction" />
          <path d="M50 119 L160 34 l-10 2 m10 -2 l-4 10" className="raw-direction" />
          <path d="M50 119 V50 l-4 9 m4 -9 l4 9" className="kept-direction" />
          <path d="M160 34 H50 M160 34 V119" className="construction" />
          <path d="M50 109 H60 V119" className="text-direction" />
          <path d="M94 112 l11 14 m0 -14 l-11 14" className="raw-direction" />
          <text x="59" y="24">ηₜ Δʷᵐₜ,⊥</text><text x="167" y="37">Δʷᵐₜ</text>
          <text x="208" y="101">Δᵗˣᵗₜ</text><text x="218" y="134">Bₜ</text>
          <text x="65" y="158">Π<tspan baselineShift="sub">Bₜ</tspan>(Δʷᵐₜ)</text>
        </svg>
      </div>
      <div className="tide-process-footer">
        <p><Localized {...active.note} /></p>
        <div className="tide-process-actions" role="group" aria-label={language === 'zh' ? '播放示意过程' : 'Play the illustration'}>
          {run && <button type="button" onClick={togglePause}>
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            {paused ? <Localized en="Resume" zh="继续" /> : <Localized en="Pause" zh="暂停" />}
          </button>}
          <button type="button" onClick={() => play('generate')}><Play size={14} aria-hidden="true" /><Localized en="Generate" zh="播放生成" /></button>
          <button type="button" onClick={() => play('read')}><RotateCcw size={14} aria-hidden="true" /><Localized en="Read back" zh="播放读回" /></button>
        </div>
      </div>
    </div>
    <figcaption><Localized en="The vertical jump marks the Fourier write. Guidance removes the projection along the text subspace Bₜ and scales the orthogonal remainder." zh="纵向跳变表示频域写入。引导时剔除文本子空间 Bₜ 上的投影，再对保留的正交分量加权。" /></figcaption>
  </figure>;
}
