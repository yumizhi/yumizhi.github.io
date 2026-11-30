'use client';

import { useEffect, useRef } from 'react';
import { asset } from '@/lib/paths';
import { useReducedMotionPreference } from '../use-reduced-motion-preference';

const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform float settle;
uniform float dark;

vec2 surface(vec3 point) {
  float tilt = .58 + .20 * settle;
  vec3 p = vec3(point.x, cos(tilt)*point.y + sin(tilt)*point.z,
                -sin(tilt)*point.y + cos(tilt)*point.z);
  float angle = atan(p.y, p.x);
  float radius = .68 + .055 * sin(3.*angle + settle);
  vec2 tube = vec2(length(p.xy) - radius, p.z - .11*sin(2.*angle + .4));
  return vec2(length(tube) - .19, atan(tube.y, tube.x));
}

void main() {
  vec2 pos = vec2(uv.x * 1.85, uv.y) * 1.10;
  vec3 p = vec3(pos, 1.5);
  float distanceToSurface;
  for (int i=0; i<48; i++) {
    distanceToSurface = surface(p).x;
    if (distanceToSurface < .001 || p.z < -1.1) break;
    p.z -= max(.001, distanceToSurface * .72);
  }
  float shadow = .11 * exp(-7.*pos.x*pos.x - 88.*(pos.y+.61)*(pos.y+.61));
  if (distanceToSurface > .003) {
    gl_FragColor = vec4(vec3(.26,.19,.24), shadow);
    return;
  }
  vec2 h = vec2(.002, 0.);
  vec3 n = normalize(vec3(surface(p+h.xyy).x-surface(p-h.xyy).x,
                          surface(p+h.yxy).x-surface(p-h.yxy).x,
                          surface(p+h.yyx).x-surface(p-h.yyx).x));
  float diffuse = max(0., dot(n,normalize(vec3(-.5,.75,1.))));
  float reflected = pow(max(0.,dot(n,normalize(vec3(-.25,.55,1.)))),18.);
  vec3 ink = mix(vec3(.33,.25,.31), vec3(.52,.39,.51), dark);
  vec3 paper = mix(vec3(.97,.94,.96), vec3(.88,.80,.86), dark);
  float engraving = .058*cos(38.*surface(p).y + 5.*p.x);
  gl_FragColor = vec4(mix(ink,paper,.18+.74*diffuse) + .11*reflected + engraving, 1.);
}`;

export function SpectralRelief() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotionPreference();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reduced || !canvas.getBoundingClientRect().width) return;
    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
    });
    if (!gl) return;
    const program = gl.createProgram();
    if (!program) return;
    const shaders = [vertex, fragment].map((source, index) => {
      const shader = gl.createShader(index === 0 ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    shaders.forEach((shader) => gl.deleteShader(shader));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const settle = gl.getUniformLocation(program, 'settle');
    const dark = gl.getUniformLocation(program, 'dark');
    const start = performance.now();
    let frame = 0;
    function paint(time: number) {
      const progress = Math.min(1, Math.max(0, (time - start) / 2400));
      gl!.uniform1f(settle, 1 - Math.pow(1 - progress, 3));
      gl!.uniform1f(dark, document.documentElement.classList.contains('dark') ? 1 : 0);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      canvas!.dataset.ready = 'true';
      if (progress < 1) frame = requestAnimationFrame(paint);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    }
    function lost() {
      cancelAnimationFrame(frame);
      delete canvas!.dataset.ready;
    }
    const theme = new MutationObserver(refresh);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    canvas.addEventListener('webglcontextlost', lost);
    refresh();
    return () => {
      lost();
      theme.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [reduced]);

  return (
    <div className="spectral-relief" aria-hidden="true">
      <img src={asset('/images/spectral-relief.webp')} width="600" height="324" alt="" />
      <canvas width="600" height="324" ref={ref} />
    </div>
  );
}
