import { ShaderMount } from '@paper-design/shaders';
import { gsap } from 'gsap';

// Parallel grooves follow one bent sheet. The highlight depends on the local
// surface normal, so turning the light picks out a different part of the fold.
const fragment = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_dark;
uniform float u_pixelRatio;
out vec4 fragColor;

float paperPressField(vec2 uv) {
  return uv.y + 0.28 * uv.x + 0.24 * sin(3.65 * uv.x + 0.76 * uv.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  uv.y = 1.0 - uv.y;
  vec2 p = vec2(uv.x * u_resolution.x / u_resolution.y, uv.y);
  float phase = paperPressField(p);
  float nx = 0.28 + 0.876 * cos(3.65 * p.x + 0.76 * p.y);
  float grazing = nx - mix(-0.64, 1.18, u_pointer.x) + 0.24 * (uv.y - u_pointer.y);
  float specular = exp(-4.0 * grazing * grazing);
  float fine = phase * u_resolution.y / (4.4 * u_pixelRatio);
  float edge = abs(fract(fine) - 0.5);
  float aa = clamp(fwidth(fine), 0.045, 0.38);
  float ruling = 1.0 - smoothstep(0.07, 0.07 + aa, edge);
  float crest = 0.5 + 0.5 * cos(8.0 * phase - 3.6 * u_pointer.y);
  vec3 plum = mix(vec3(0.42,0.32,0.51), vec3(0.59,0.46,0.66), u_dark);
  vec3 pearl = mix(vec3(0.64,0.62,0.77), vec3(0.76,0.75,0.89), u_dark);
  vec3 ink = mix(plum, pearl, crest * specular);
  float alpha = (0.055 + 0.13 * specular + (0.11 + 0.23 * specular) * ruling)
                * (0.56 + 0.44 * crest);
  fragColor = vec4(ink * alpha, alpha);
}`;

export function mountPrintMaterial(layer: HTMLElement, x: number, y: number) {
  const point = { x, y };
  const shader = new ShaderMount(layer, fragment, {
    u_pointer: [x,y], u_dark: Number(document.documentElement.classList.contains('dark')),
  }, { alpha: true, powerPreference: 'low-power' }, 0, 0, 1, 320000);
  let frame = 0;
  function draw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = 0;
      shader.setUniforms({u_pointer: [point.x,point.y], u_dark: Number(document.documentElement.classList.contains('dark'))});
    });
  }
  const timing = {duration: 0.28, ease: 'power3.out', onUpdate: draw};
  const followX = gsap.quickTo(point, 'x', timing);
  const followY = gsap.quickTo(point, 'y', timing);
  function stop() {
    followX.tween.pause();
    followY.tween.pause();
    cancelAnimationFrame(frame);
    frame = 0;
  }
  return {
    move(nx: number, ny: number) { followX(nx); followY(ny); },
    draw, stop,
    dispose() { stop(); followX.tween.kill(); followY.tween.kill(); shader.dispose(); },
  };
}
