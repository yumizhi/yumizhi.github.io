'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Play, RotateCcw } from 'lucide-react';
import { StaticMeshGradient } from '@paper-design/shaders-react';
import { useTheme } from 'next-themes';
import { Localized, useLanguage } from '../language';
import { Button } from '../ui/coss/button';
import { asset } from '@/lib/paths';
import { paintField, fieldWidth, fieldHeight } from './sampling-field';
import './process.css';

const car = asset('/images/tide-paper/tide-car.webp');
const coolPaper = ['#f9fafb', '#e1dde5', '#f5f4f7', '#e9e7ec'];
const darkPaper = ['#191820', '#302736', '#24222e', '#1e1f26'];
const states = [
  { en: 'From noise', zh: '从噪声开始' },
  { en: 'Watermark written', zh: '写入水印' },
  { en: 'Denoising with the mark', zh: '带着水印继续去噪' },
  { en: 'Read back to the write', zh: '倒推回写入处' },
];

export function TideProcess() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const animation = useRef<ReturnType<typeof animate> | null>(null);
  const progress = useMotionValue(1);
  const reading = useRef(false);
  const [readback, setReadback] = useState(false);
  const [stage, setStage] = useState(2);
  const [hasShader, setHasShader] = useState(false);
  const reduced = useReducedMotion();
  const dark = useTheme().resolvedTheme === 'dark';
  const zh = useLanguage().language === 'zh';

  function paint(value: number) {
    const ctx = canvas.current?.getContext('2d');
    if (ctx) paintField(ctx, { value, dark, reading: reading.current });
  }

  useMotionValueEvent(progress, 'change', value => {
    paint(value);
    setStage(reading.current ? 3 : value < .27 ? 0 : value < .49 ? 1 : 2);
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
  // The field retains its playback position when the palette changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark, progress]);
  useEffect(() => () => animation.current?.stop(), []);
  useEffect(() => {
    if (!reduced) return;
    animation.current?.stop();
    progress.jump(1);
  }, [reduced, progress]);

  function play(reverse: boolean) {
    animation.current?.stop();
    reading.current = reverse;
    setReadback(reverse);
    const initial = reduced ? 1 : 0;
    progress.jump(initial);
    paint(initial);
    setStage(reverse ? 3 : reduced ? 2 : 0);
    if (!reduced) animation.current = animate(progress, 1, {
      duration: reverse ? 2.3 : 4.6,
      ease: 'linear',
    });
  }

  return (
    <figure id="trajectory-figure" className="tide-process">
      <div id="timing-study" className="tide-field" data-direction={readback ? 'read' : 'generate'}>
        {hasShader && <StaticMeshGradient className="tide-field-grain" colors={dark ? darkPaper : coolPaper}
          positions={16} mixing={.78} waveX={.26} grainOverlay={.09} maxPixelCount={450000} aria-hidden="true" />}
        <div className="tide-field-heading">
          <span><Localized en="TIDE · Sampling" zh="TIDE · 采样过程" /></span>
          <strong><Localized {...states[stage]} /></strong>
        </div>
        <canvas className="tide-field-canvas" ref={canvas} width={fieldWidth} height={fieldHeight} aria-hidden="true" />
      </div>
      <div className="tide-process-footer">
        <a className="tide-process-sample" href={asset('/images/tide-results-original.webp')} target="_blank" rel="noreferrer">
          <img src={car} width={226} height={226} alt="" loading="lazy" />
          <span><Localized en="Paper figure" zh="论文成图" /><ArrowUpRight aria-hidden="true" /></span>
        </a>
        <div className="tide-process-actions" role="group" aria-label={zh ? '演示过程' : 'Play the illustration'}>
          <Button variant="ghost" size="sm" onClick={() => play(true)}><RotateCcw aria-hidden="true" /><Localized en="Read back" zh="看读回" /></Button>
          <Button variant="outline" size="sm" onClick={() => play(false)}><Play aria-hidden="true" /><Localized en="Generate" zh="看生成" /></Button>
        </div>
      </div>
      <figcaption><Localized en="Schematic scene. The jump is the write. The purple path carries the mark through the remaining updates." zh="过程示意。跳变处是写入水印的时刻，紫色轨迹带着水印继续去噪。" /></figcaption>
    </figure>
  );
}
