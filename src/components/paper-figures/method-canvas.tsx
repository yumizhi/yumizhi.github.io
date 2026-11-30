'use client';

import { useEffect, useRef } from 'react';
import { useCurrentFrame } from 'remotion';

type Palette = { ink: string; soft: string; accent: string };
type Scene = (ctx: CanvasRenderingContext2D, frame: number, zh: boolean, colors: Palette) => void;

function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  size = 18,
) {
  ctx.fillStyle = color;
  ctx.font = `500 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
}

function line(ctx: CanvasRenderingContext2D, points: number[][], color: string, width = 1.5) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

const spectrum: Scene = (ctx, frame, zh, c) => {
  const phase = Math.min(3, Math.floor(frame / 90));
  const progress = (frame % 90) / 89;
  if (phase === 2) {
    const x = 200,
      y = 170;
    const dx = 135 * Math.max(0, 1 - progress * 1.8);
    line(
      ctx,
      [
        [80, y],
        [405, y],
      ],
      c.soft,
    );
    line(
      ctx,
      [
        [x, y],
        [335, 66],
      ],
      c.soft,
      2,
    );
    line(
      ctx,
      [
        [x, y],
        [x + dx, 66],
      ],
      c.accent,
      3,
    );
    line(
      ctx,
      [
        [x + dx - 6, 77],
        [x + dx, 66],
        [x + dx + 8, 74],
      ],
      c.accent,
      2,
    );
    label(ctx, zh ? '文本子空间' : 'Text subspace', 330, 196, c.ink);
    label(ctx, zh ? '水印更新' : 'Watermark update', x + dx, 49, c.accent);
    return;
  }
  const band = phase === 0 ? 0 : phase === 1 ? Math.min(1, progress * 2) : 1;
  // Illustrative Fourier plane. Opposite sample positions share the same radius.
  for (let y = -12; y <= 12; y++)
    for (let x = -23; x <= 23; x++) {
      const r = Math.hypot(x, y);
      const envelope = Math.exp((-r * r) / 155);
      const ring = Math.abs(r - 7.8) < 0.72;
      const wave = (1 + Math.cos(x * 0.9 + y * 0.7) * Math.cos(frame * 0.025)) / 2;
      ctx.globalAlpha = 0.06 + envelope * (0.14 + 0.53 * wave) + (ring ? band * 0.24 : 0);
      ctx.fillStyle = ring && band > 0 ? c.accent : c.ink;
      ctx.beginPath();
      ctx.arc(
        240 + x * 8,
        112 + y * 8,
        1 + envelope * wave + (ring ? 1.4 * band : 0),
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
  ctx.globalAlpha = 1;
  if (phase === 3) {
    ctx.beginPath();
    ctx.arc(240, 112, 63, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * progress);
    ctx.lineWidth = 2;
    ctx.strokeStyle = c.accent;
    ctx.stroke();
  }
  const legends = zh
    ? ['写入前的频谱', '在掩码内替换系数', '', '反演后在同一环带比对']
    : [
        'Spectrum before writing',
        'Replace coefficients inside the mask',
        '',
        'Compare the recovered band',
      ];
  label(ctx, legends[phase], 240, 248, c.ink);
};

const gates: Scene = (ctx, frame, zh, c) => {
  const phase = Math.floor(frame / 100);
  const u = 0.5 - 0.47 * Math.cos(((frame % 100) / 99) * Math.PI * 2);
  if (phase === 0) {
    const x0 = 90,
      span = 325,
      p = 0.35;
    for (const [i, title] of ['M⁻', 'M⁺'].entries()) {
      const y = 95 + i * 65;
      label(ctx, title, 48, y + 6, c.ink, 21);
      line(
        ctx,
        [
          [x0, y],
          [x0 + span, y],
        ],
        c.soft,
        6,
      );
      line(
        ctx,
        [
          [x0 + (i ? 1 - p : 0) * span, y],
          [x0 + (i ? 1 : p) * span, y],
        ],
        c.accent,
        6,
      );
    }
    line(
      ctx,
      [
        [x0 + u * span, 62],
        [x0 + u * span, 183],
      ],
      c.ink,
    );
    label(ctx, `u = ${u.toFixed(2)}`, x0 + u * span, 48, c.ink);
    label(
      ctx,
      zh ? '同一个 u，两个开关；p = 0.35' : 'One draw, two gates · p = 0.35',
      240,
      230,
      c.ink,
    );
    return;
  }
  const levels = [0.92, 0.83, 0.71, 0.54, 0.42, 0.33, 0.21, 0.13];
  const keep = phase === 1 ? 6 : frame % 100 < 35 ? 6 : frame % 100 < 68 ? 3 : 4;
  levels.forEach((value, i) => {
    const x = 72 + 48 * i;
    const h = phase === 1 ? 25 + value * 68 * (0.65 + 0.35 * u) : value * 95;
    ctx.fillStyle = i < keep ? c.accent : c.soft;
    ctx.fillRect(x, 176 - h, 23, h);
  });
  line(
    ctx,
    [
      [55, 178],
      [443, 178],
    ],
    c.ink,
  );
  label(
    ctx,
    phase === 1
      ? zh
        ? '固定支撑，更新幅度'
        : 'Hold support fixed · update amplitudes'
      : zh
        ? `尝试按概率排序的前 ${keep} 项`
        : `Test a prefix of ${keep} ranked coordinates`,
    240,
    222,
    c.ink,
  );
};

const transfer: Scene = (ctx, frame, zh, c) => {
  const phase = Math.floor(frame / 100);
  if (phase === 2) {
    const best = new Set([7, 11, 17, 22]);
    for (let i = 0; i < 30; i++) {
      const x = 144 + (i % 6) * 33,
        y = 35 + Math.floor(i / 6) * 33;
      ctx.fillStyle = best.has(i) ? c.accent : c.soft;
      ctx.globalAlpha = best.has(i) ? 1 : 0.65 - 0.4 * Math.min(1, (frame % 100) / 64);
      ctx.fillRect(x, y, 27, 27);
    }
    ctx.globalAlpha = 1;
    label(
      ctx,
      zh ? '按截断后收益保留四个空间位置' : 'Keep four positions by clipping-adjusted savings',
      240,
      227,
      c.ink,
      17,
    );
    return;
  }
  const models = ['VGG19', 'ResNet152', 'DenseNet201'];
  const query = phase === 0 ? 1 : 2;
  const travel = (frame % 100) / 99;
  models.forEach((name, i) => {
    const y = 59 + i * 64,
      q = i === query;
    const ends = q
      ? [
          [230, 124],
          [345, y],
        ]
      : [
          [115, y],
          [230, 124],
        ];
    line(ctx, ends, q ? c.accent : c.soft, 2);
    const t = q ? Math.max(0, travel * 2 - 1) : Math.min(1, travel * 2);
    const [[a, b], [d, e]] = ends;
    ctx.fillStyle = q ? c.accent : c.ink;
    ctx.beginPath();
    ctx.arc(a + (d - a) * t, b + (e - b) * t, 4, 0, 2 * Math.PI);
    ctx.fill();
    label(ctx, name, q ? 396 : 63, y + 6, q ? c.accent : c.ink, 16);
  });
  label(ctx, zh ? '支持模型' : 'Support', 74, 231, c.ink);
  label(ctx, zh ? '候选更新' : 'Proposal', 230, 159, c.ink);
  label(ctx, zh ? '留一查询' : 'Held-out query', 384, 231, c.accent);
};

const scenes = { tide: spectrum, sasbo: gates, sam: transfer };

export function MethodCanvas({
  kind,
  dark,
  zh,
}: {
  kind: keyof typeof scenes;
  dark: boolean;
  zh: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 480, 270);
    const colors = {
      ink: dark ? '#e4e0e4' : '#343036',
      soft: dark ? '#504953' : '#ded9dd',
      accent: dark ? '#dbabd1' : '#784669',
    };
    scenes[kind](ctx, frame, zh, colors);
  }, [kind, frame, zh, dark]);
  return (
    <canvas
      ref={ref}
      width={960}
      height={540}
      className="apple-visual-canvas method-drawing"
      aria-hidden="true"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
