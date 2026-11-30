export const fieldWidth = 780;
export const fieldHeight = 400;

type Point = { x: number; y: number };
type Surface = (u: number, v: number) => number;
const write = .46;
const start = .09;
const end = .92;

function ease(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function mound(u: number, v: number, x: number, y: number, width: number, depth: number) {
  return Math.exp(-(((u - x) / width) ** 2 + ((v - y) / depth) ** 2));
}

function terrain(u: number, v: number) {
  const edge = ease(Math.min(u, 1 - u) / .13) * ease((1 - Math.abs(v)) / .25);
  return edge * (
    .22 * mound(u, v, .22, .37, .22, .53) +
    .68 * mound(u, v, .67, -.27, .19, .49) +
    .34 * mound(u, v, .80, .49, .22, .51) -
    .13 * mound(u, v, .44, .19, .18, .39) +
    .045 * Math.sin(u * 22 + v * 6)
  );
}

function project(u: number, v: number, z: number): Point {
  return { x: 84 + u * 612 + v * 58, y: 271 - u * 83 + v * 94 - z * 150 };
}

function stroke(ctx: CanvasRenderingContext2D, points: Point[], color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();
}

function path(startAt: number, endAt: number, at: (u: number) => Point) {
  return Array.from({ length: 51 }, (_, i) => at(startAt + (endAt - startAt) * i / 50));
}

function dot(ctx: CanvasRenderingContext2D, p: Point, radius: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function centerLine(u: number) {
  return -.38 + .53 * Math.sin(u * Math.PI) - .1 * u;
}

function markedLine(u: number) {
  return centerLine(u) + .39 * (1 - ease((u - write) / (end - write))) + .065;
}

const dust = Array.from({ length: 78 }, (_, i) => ({
  u: start + Math.cos(i * 2.399963) * Math.sqrt(i / 78) * .105,
  v: centerLine(start) + Math.sin(i * 2.399963) * Math.sqrt(i / 78) * .52,
  radius: i % 6 === 0 ? 1.9 : 1.05,
}));

function paintSurface(ctx: CanvasRenderingContext2D, shape: Surface, dark: boolean) {
  const columns = 69, rows = 45;
  const grid = Array.from({ length: rows + 1 }, (_, j) => {
    const v = -1 + 2 * j / rows;
    return Array.from({ length: columns + 1 }, (_, i) => {
      const u = i / columns;
      const z = shape(u, v);
      return { ...project(u, v, z), u, v, z };
    });
  });

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const a = grid[j][i], b = grid[j][i + 1];
      const c = grid[j + 1][i + 1], d = grid[j + 1][i];
      const dx = -(b.z - a.z) * columns * .26;
      const dy = -(d.z - a.z) * rows * .41;
      const luminance = (.51 * dx - .68 * dy + .53) / Math.hypot(dx, dy, 1);
      const elevation = Math.max(0, a.z);
      const light = dark ? 29 + 29 * luminance + 11 * elevation : 67 + 19 * luminance - 10 * elevation;
      const fade = ease(Math.min(a.u, 1 - a.u) / .16) * ease((1 - Math.abs(a.v)) / .32);
      if (fade < .012) continue;
      ctx.fillStyle = `hsla(${263 + 24 * a.u}, ${10 + 15 * a.u}%, ${light}%, ${.85 * fade})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x + .8, b.y);
      ctx.lineTo(c.x + .8, c.y + .65);
      ctx.lineTo(d.x, d.y + .65);
      ctx.closePath();
      ctx.fill();
    }
  }

  for (let j = 3; j < rows - 2; j += 2) {
    const tone = ctx.createLinearGradient(30, 0, 755, 0);
    tone.addColorStop(0, '#ffffff00');
    tone.addColorStop(.28, dark ? '#faf0ff52' : '#ffffffa5');
    tone.addColorStop(.72, dark ? '#faf0ff65' : '#ffffffe0');
    tone.addColorStop(1, '#ffffff00');
    ctx.strokeStyle = tone;
    ctx.lineWidth = j % 6 === 3 ? .93 : .62;
    ctx.beginPath();
    for (let i = 0; i <= columns; i++) {
      const p = grid[j][i];
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
}

export function paintField(ctx: CanvasRenderingContext2D, { value, dark, reading }: {
  value: number; dark: boolean; reading: boolean;
}) {
  const neutral = dark ? '#f3eef8' : '#565564';
  const violet = dark ? '#fcc1f5' : '#75296f';
  const halo = dark ? '#fac0f353' : '#9631864d';
  const head = value < .27
    ? start + (write - start) * ease(value / .27)
    : value < .49 ? write : write + (end - write) * ease((value - .49) / .51);
  const active = reading ? end - (end - write) * ease(value) : head;
  const markV = markedLine(write);
  const lift = value < .27 ? 0 : ease((value - .27) / .15);
  const ripple = Math.sin(Math.PI * value) * (reading ? .08 : .13);
  const shape: Surface = (u, v) => terrain(u, v) + ripple * mound(u, v, active, centerLine(active), .20, .48);

  ctx.clearRect(0, 0, fieldWidth, fieldHeight);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  paintSurface(ctx, shape, dark);

  const fromUV = (u: number, v: number, height = 0) => project(u, v, shape(u, v) + height);
  const cleanAt = (u: number) => fromUV(u, centerLine(u), .022);
  const markedAt = (u: number) => fromUV(u, markedLine(u), .023);
  const pre = cleanAt(write), post = markedAt(write);
  const shown = reading ? end : head;

  ctx.globalAlpha = .49;
  dust.forEach(({u,v,radius}) => {
    const drawIn = ease(value / .25);
    const drift = value === 1 || reading ? 1 : .6 + .4 * drawIn;
    dot(ctx, fromUV(start + (u - start) * drift, v * drift, .03), radius, neutral);
  });
  ctx.globalAlpha = 1;

  function ribbon(points: Point[], color: string) {
    stroke(ctx, points, dark ? '#201926ab' : '#fffafaeb', 5.5);
    stroke(ctx, points, color, 2.2);
  }
  ribbon(path(start, Math.min(write, shown), cleanAt), neutral);

  if (shown >= write) {
    const injection = reading ? 1 : lift;
    const hit = { x: pre.x + (post.x - pre.x) * injection, y: pre.y + (post.y - pre.y) * injection };
    ctx.setLineDash([2.2, 4]);
    stroke(ctx, [pre, hit], violet, 1.7);
    ctx.setLineDash([]);
    dot(ctx, pre, 3.4, neutral);
    dot(ctx, hit, 13, halo);
    dot(ctx, hit, 4.3, violet);

    if (shown > write) {
      ribbon(path(write, shown, markedAt), violet);
      for (const at of [.56, .65, .74, .83]) {
        if (at > shown) continue;
        const turning = mound(at, 0, .65, 0, .12, 1);
        const reach = .19 - turning * .11;
        const origin = fromUV(at, markedLine(at) + reach, .028);
        const tip = markedAt(at);
        stroke(ctx, [origin, tip], halo, 2);
        dot(ctx, origin, 2.1, violet);
      }
    }
    if (!reading && head === write && value < .49) {
      const bloom = Math.sin(Math.PI * ease((value - .27) / .22));
      dot(ctx, hit, 9 + 19 * bloom, halo);
    }
  }

  if (reading) {
    // A separate arc marks the inferred return to the write position.
    const recoveredAt = (u: number) => {
      const p = markedAt(u);
      return { x: p.x, y: p.y - 73 * Math.sin(Math.PI * (u - write) / (end - write)) };
    };
    ctx.setLineDash([4, 6]);
    stroke(ctx, path(active, end, recoveredAt), violet, 2);
    ctx.setLineDash([]);
    const p = recoveredAt(active);
    dot(ctx, p, 12, halo);
    dot(ctx, p, 4.5, violet);
  } else if (head !== write) {
    const p = head < write ? cleanAt(head) : markedAt(head);
    dot(ctx, p, 12, halo);
    dot(ctx, p, 5, head < write ? neutral : violet);
  }
}
