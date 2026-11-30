'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent } from 'motion/react';
import { useReducedMotionPreference } from '../use-reduced-motion-preference';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { StaticMeshGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { Localized, useLanguage } from '../language';
import { paintField, fieldWidth, fieldHeight } from './sampling-field';
import '../apple-canvas.css';
import './process.css';

const lightMesh = ['#f8f8fa', '#e5dfea', '#f5f4f7', '#ece8f0'];
const darkMesh = ['#17161d', '#2e2434', '#1f1d27', '#1a1922'];

const stages = [
  { en: 'Standard denoising from noise', zh: '从初始噪声建立构图' },
  { en: 'Mid-step Fourier write at τ', zh: '在第 τ 步写入频域水印' },
  { en: 'Orthogonal trajectory guidance', zh: '沿正交子空间继续去噪' },
  { en: 'Null-prompt partial inversion', zh: '空提示词部分反演至 τ' },
] as const;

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

  function paint(value: number) {
    const ctx = canvas.current?.getContext('2d');
    if (ctx) paintField(ctx, { value, dark, reading: reading.current });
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
      duration: reverse ? 2.6 : 5.2,
      ease: 'linear',
      onComplete: () => {
        controls.current = null;
        if (!autoLoop || userPaused.current || !onScreen.current) return;
        timer.current = window.setTimeout(() => {
          if (!userPaused.current && onScreen.current) {
            runLeg(!reverse, true);
          }
        }, reverse ? 1300 : 1100);
      },
    });
    if (!onScreen.current || userPaused.current) {
      controls.current.pause();
    }
  }

  useMotionValueEvent(progress, 'change', value => {
    paint(value);
    setStage(reading.current ? 3 : value < 0.27 ? 0 : value < 0.49 ? 1 : 2);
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
    node.width = fieldWidth * ratio;
    node.height = fieldHeight * ratio;
    node.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint(progress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark]);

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
        else runLeg(!reading.current, true);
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
      else runLeg(!reading.current, true);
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
            positions={16}
            mixing={0.76}
            waveX={0.24}
            grainOverlay={0.07}
            maxPixelCount={420000}
            aria-hidden="true"
          />
        )}
        <div className="apple-visual-header">
          <div className="apple-visual-title">
            <span><Localized en="TIDE · Latent Trajectory" zh="TIDE · 潜空间轨迹" /></span>
            <strong aria-live="polite"><Localized {...stages[stage]} /></strong>
          </div>
          <div className="apple-visual-controls" role="group" aria-label={language === 'zh' ? '动画控制' : 'Animation controls'}>
            {!reduced && (
              <button type="button" className="apple-visual-btn" onClick={togglePause} aria-label={paused ? (language === 'zh' ? '继续播放' : 'Resume') : (language === 'zh' ? '暂停' : 'Pause')}>
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                <span>{paused ? <Localized en="Play" zh="播放" /> : <Localized en="Pause" zh="暂停" />}</span>
              </button>
            )}
            <button type="button" className="apple-visual-btn" aria-label={language === 'zh' ? '生成' : 'Generate'} onClick={() => triggerMode(false)}>
              <Play size={13} aria-hidden="true" />
              <span><Localized en="Generate" zh="生成" /></span>
            </button>
            <button type="button" className="apple-visual-btn" aria-label={language === 'zh' ? '反演' : 'Read back'} onClick={() => triggerMode(true)}>
              <RotateCcw size={13} aria-hidden="true" />
              <span><Localized en="Read back" zh="反演" /></span>
            </button>
          </div>
        </div>
        <canvas
          ref={canvas}
          className="apple-visual-canvas"
          width={fieldWidth}
          height={fieldHeight}
          role="img"
          aria-label={language === 'zh'
            ? 'TIDE 在潜空间流形上的采样与部分反演动画：先按标准去噪建立构图，在第 τ 步写入水印并施加正交引导，验证时经空提示词反演回写入处。'
            : 'Animated TIDE sampling and partial inversion manifold: standard denoising establishes layout, Fourier watermark injects at step tau with orthogonal guidance, and null-prompt inversion arcs back to verify.'}
        />
      </div>
      <figcaption>
        <strong><Localized en="Trajectory-aware propagation." zh="轨迹感知的水印传播与回读。" /></strong>{' '}
        <Localized
          en="Standard denoising carries initial noise until step τ before TIDE writes the Fourier mark, adjusts orthogonal guidance along the curved manifold, and recovers the write step via null-prompt inversion."
          zh="前段保持标准去噪以稳定画面构图，第 τ 步在频域写入水印并沿曲率自适应调节正交引导；验证阶段经虚线弧线反演回到写入步完成核验。"
        />
      </figcaption>
    </figure>
  );
}
