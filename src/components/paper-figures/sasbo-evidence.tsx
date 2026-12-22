'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { asset } from '@/lib/paths';
import { useLanguage } from '../language';
import './evidence-figure.css';
import './sasbo-evidence.css';

const side = 468;
const windowPixels = 13;
const halfWindow = Math.floor(windowPixels / 2);
const plates = [
  { file: 'clean', en: 'Original', zh: '原图' },
  { file: 'attack', en: 'SASBO', zh: 'SASBO' },
  { file: 'map', en: 'Support map', zh: '支撑图' },
] as const;

function url(file: string) {
  return asset('/images/research-motion/sasbo-' + file + '.webp');
}

function clamp(value: number) {
  return Math.max(0, Math.min(side - 1, value));
}

export function SasboEvidence({ original }: { original: string }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const instructions = useId();
  const figureRef = useRef<HTMLElement>(null);
  const [view, setView] = useState(0);
  const [point, setPoint] = useState({ x: 228, y: 172 });
  const [rasters, setRasters] = useState<Partial<Record<string, ImageData>>>({});
  useEffect(() => {
    let active = true;
    function readPlates() {
      for (const { file } of plates) {
        const image = new Image();
        image.onload = () => {
          if (!active || image.naturalWidth !== side || image.naturalHeight !== side) return;
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = side;
          const context = canvas.getContext('2d');
          if (!context) return;
          context.drawImage(image, 0, 0);
          const pixels = context.getImageData(0, 0, side, side);
          setRasters(previous => ({ ...previous, [file]: pixels }));
        };
        image.src = url(file);
      }
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      readPlates();
    }, { rootMargin: '240px' });
    if (figureRef.current) observer.observe(figureRef.current);
    return () => { active = false; observer.disconnect(); };
  }, []);

  function locate(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setPoint({
      x: clamp(Math.floor((event.clientX - rect.left) * side / rect.width)),
      y: clamp(Math.floor((event.clientY - rect.top) * side / rect.height)),
    });
  }

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const directions: Record<string, readonly [number, number]> = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    setPoint(previous => ({ x: clamp(previous.x + direction[0]), y: clamp(previous.y + direction[1]) }));
  }

  const position = (point.y * side + point.x) * 4;
  const cleanData = rasters.clean?.data;
  const attackData = rasters.attack?.data;
  const deltas = cleanData && attackData
    ? [0, 1, 2].map(channel => attackData[position + channel] - cleanData[position + channel])
    : null;
  const deltaChanged = deltas ? deltas.some(delta => delta !== 0) : false;
  const deltaText = deltas ? deltas.map(delta => (delta > 0 ? `+${delta}` : String(delta))).join(' · ') : '—';

  return <figure ref={figureRef} className="paper-evidence-figure sasbo-inspector" id="sasbo-pixel-inspector">
    <p className="figure-instruction">{zh ? "切换原图、SASBO 与支撑图，点选、拖动或输入坐标查看对应像素的 RGB 读数。" : "Switch between the original, attacked, and support-map plates, then click, drag, or enter coordinates to read RGB values."}</p>
    <header className="sasbo-inspector-head">
      <p
        className="sasbo-inspector-title"
        style={{ margin: 0, fontSize: '1.12rem', fontWeight: 600, fontFamily: 'var(--font-display)', lineHeight: 1.25 }}
      >
        {zh ? '逐像素看论文图 1' : 'Figure 1, pixel by pixel'}
      </p>
      <div role="group" aria-label={zh ? '查看图版' : 'Displayed plate'} className="sasbo-views">
        {plates.map((plate, i) => <button key={plate.file} type="button" aria-pressed={view === i}
          onClick={() => setView(i)}>{plate[language]}</button>)}
      </div>
    </header>
    <div className="sasbo-inspector-body">
      <div className="sasbo-picker" role="group" tabIndex={0} aria-label={zh ? '图版像素位置' : 'Plate pixel position'}
        aria-describedby={instructions} onKeyDown={move}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          locate(event);
        }}
        onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) locate(event); }}>
        {plates.map((plate, i) => <img key={plate.file} src={url(plate.file)} alt={zh ? '论文狗图 · ' + plate.zh : 'Dog example · ' + plate.en}
          width={side} height={side} loading="lazy" draggable={false} hidden={view !== i} />)}
        <span className="sasbo-reticle" aria-hidden="true" style={{
          left: (point.x + .5) / side * 100 + '%', top: (point.y + .5) / side * 100 + '%',
        }} />
      </div>
      <div className="sasbo-samples">
        <div className="sasbo-location">
          <strong>{zh ? '取样位置' : 'Sample position'}</strong>
          <span className="sasbo-coordinates">{(['x', 'y'] as const).map(axis =>
            <label key={axis}>{axis}<input aria-label={zh ? axis + ' 坐标（像素）' : axis + ' coordinate (pixels)'}
              type="number" min="0" max={side - 1} value={point[axis]}
              onChange={event => {
                const value = event.currentTarget.valueAsNumber;
                if (Number.isFinite(value)) setPoint(previous => ({ ...previous, [axis]: clamp(Math.round(value)) }));
              }} /></label>)}</span>
        </div>
        {plates.map(plate => {
          const data = rasters[plate.file]?.data;
          const rgb = data?.slice(position, position + 3).join(' · ');
          const grid = instructions + '-' + plate.file;
          return <div className="sasbo-sample" key={plate.file}>
            <svg aria-hidden="true" viewBox={`${point.x - halfWindow} ${point.y - halfWindow} ${windowPixels} ${windowPixels}`} className="sasbo-loupe">
              <defs><pattern id={grid} width="1" height="1" patternUnits="userSpaceOnUse">
                <path d="M0 1V0H1" fill="none" stroke="white" strokeOpacity=".32" strokeWidth=".07" />
              </pattern></defs>
              <image href={url(plate.file)} width={side} height={side} style={{ imageRendering: 'pixelated' }} />
              <rect x={point.x - halfWindow} y={point.y - halfWindow} width={windowPixels} height={windowPixels} fill={`url(#${grid})`} />
              <rect x={point.x} y={point.y} width="1" height="1" fill="none" stroke="black" strokeWidth="0.21" />
              <rect x={point.x} y={point.y} width="1" height="1" fill="none" stroke="white" strokeWidth="0.09" />
            </svg>
            <div><strong>{plate[language]}</strong><small>RGB</small><output aria-label={plate[language] + ' RGB'} aria-live="off">{rgb ?? '—'}</output></div>
          </div>;
        })}
        <div
          className="sasbo-delta"
          style={{
            gridColumn: '1 / -1',
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: '0.6rem',
            paddingTop: '0.55rem',
            borderTop: '1px solid var(--figure-edge)',
            fontSize: '0.79rem',
          }}
        >
          <span style={{ color: 'var(--figure-muted)', fontWeight: 550 }}>
            {zh ? '通道差值 ΔR · ΔG · ΔB' : 'Channel delta ΔR · ΔG · ΔB'}
          </span>
          <span
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontVariantNumeric: 'tabular-nums',
              fontWeight: deltaChanged ? 650 : 500,
              color: deltaChanged ? 'var(--figure-accent)' : 'var(--figure-muted)',
            }}
            aria-label={zh ? '原图与 SASBO 通道差值' : 'RGB delta between Original and SASBO'}
          >
            {deltaText}
          </span>
        </div>
      </div>
    </div>
    <p className="sasbo-instructions" id={instructions}>{zh ? '点选或拖动取样框，也可用方向键逐像素移动。三个窗口均显示同一位置周围的 13 × 13 像素。' : 'Click or drag to sample. Arrow keys move one pixel. Each window shows the same 13 × 13 neighborhood.'}</p>
    <figcaption>{zh ? '读数来自论文图 1 的 468 × 468 图版，坐标从左上角 (0, 0) 起算。支撑图记录通道改动的位置；RGB 为已发表图版的颜色值。' : 'Coordinates start at (0, 0) in the upper left of each 468 × 468 plate. The support map shows changed channels. The RGB values sample the published figure.'}{' '}
      <a href={asset(original)} target="_blank" rel="noreferrer">{zh ? '完整原图' : 'Complete figure'}</a>
    </figcaption>
  </figure>;
}
