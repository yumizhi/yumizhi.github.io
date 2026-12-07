// Red and green encode the local surface normal. A flat face has neutral
// displacement. Each rounded corner joins the same shoulder as the straight sides.
export function makeLensMap(width: number, height: number, radius: number, shoulder: number, profile: 'edge' | 'bar' | 'selection' = 'edge') {
  const optical = profile === 'bar';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const pixels = ctx.createImageData(width, height);
  const halfW = width / 2, halfH = height / 2;
  radius = Math.min(halfW, halfH, radius);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + .5 - halfW, py = y + .5 - halfH;
      const qx = Math.abs(px) - halfW + radius, qy = Math.abs(py) - halfH + radius;
      const cx = Math.max(qx, 0), cy = Math.max(qy, 0);
      const corner = Math.hypot(cx, cy);
      const depth = radius - corner - Math.min(Math.max(qx, qy), 0);
      const nx = Math.sign(px) * (corner ? cx / corner : Number(qx > qy));
      const ny = Math.sign(py) * (corner ? cy / corner : Number(qy >= qx));
      // A rounded shoulder refracts toward the centre. Snell's law for
      // air/glass gives the lateral ray offset through a unit thickness.
      const t = Math.max(0, Math.min(1, depth / shoulder));
      const angle = optical ? Math.asin(1-t) : 0;
      const bend = optical ? 116 * Math.tan(angle - Math.asin(Math.sin(angle)/1.48)) : depth >= 0 && depth < shoulder ? 126 * (1 - depth / shoulder) ** 1.55 : 0;
      const i = (y * width + x) * 4;
      // Sample slightly nearer the centre under the travelling selection.
      // Taper magnification into the shoulder so the two fields join.
      const zoom = profile === 'selection' ? 78*t*t*(3-2*t) : 0;
      pixels.data[i] = 128 - nx * bend - zoom*px/halfW;
      pixels.data[i + 1] = 128 - ny * bend - zoom*py/halfW;
      // Blue is independent of displacement and masks the frosted interior.
      pixels.data[i + 2] = optical ? 255*t*t*(3-2*t) : 128;
      pixels.data[i + 3] = depth < 0 ? 0 : 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}
