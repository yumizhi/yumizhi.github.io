'use client';

import { useState } from 'react';
import { Localized } from '../language';
import './layered-diagrams.css';

export function SasboDiagram() {
  const [probabilityPercent, setProbability] = useState(35);
  const [samplePercent, setDraw] = useState(20);
  const p = probabilityPercent / 100;
  const u = samplePercent / 100;
  const minus = Number(samplePercent < probabilityPercent);
  const plus = Number(samplePercent + probabilityPercent > 100);
  return <figure id="mask-figure" className="layer-diagram">
    <figcaption><Localized en="Input image x · Factorized perturbation" zh="输入图像 x · 分解扰动" />
      <span>δ = M ⊙ E　·　M ∈ {'{0, 1}'}　·　E ∈ [−ε, ε]</span>
    </figcaption>
    <div className="layer-fork">
      <section className="layer-blue">
        <h3><Localized en="Discrete coordinate gate · ARM" zh="离散坐标开关 · ARM" /></h3>
        <p>pⱼ = σ(φⱼ)　·　u ∼ U(0, 1)</p>
        <label>p = {p.toFixed(2)}<input aria-label="p" type="range" min="0" max="100" value={probabilityPercent} aria-valuetext={p.toFixed(2)} onChange={e => setProbability(e.target.valueAsNumber)} /></label>
        <label>u = {u.toFixed(2)}<input aria-label="u" type="range" min="0" max="100" value={samplePercent} aria-valuetext={u.toFixed(2)} onChange={e => setDraw(e.target.valueAsNumber)} /></label>
        {[{upper: false, bit: minus}, {upper: true, bit: plus}].map(({upper, bit}) => <div key={String(upper)} className="mask-interval">
          <span>{upper ? 'M⁺ = 𝟙[u > 1−p]' : 'M⁻ = 𝟙[u < p]'} = {bit}</span>
          <div aria-hidden="true"><i style={{width: p * 100 + '%', left: upper ? 'auto' : 0, right: upper ? 0 : 'auto'}} /><b style={{left: u * 100 + '%'}} /></div>
        </div>)}
        <p><Localized en="Example loss" zh="示例损失" />　F(0) = 1, F(1) = 0</p>
        <p>(F(M⁺) − F(M⁻)) (u − ½) = <output>{((minus - plus) * (u - .5)).toFixed(2)}</output></p>
      </section>
      <section className="layer-peach">
        <h3><Localized en="Continuous amplitude & pruning" zh="连续幅度与剪枝" /></h3>
        <p><Localized en="With M fixed, take a projected gradient step on active amplitudes." zh="固定 M，仅对选中位置的幅度做投影梯度更新。" /></p>
        <p className="layer-formula">−ε ≤ Eⱼ ≤ ε</p>
        <hr />
        <p><Localized en="Rank selected channels by probability. A binary search over prefixes finds the retained support under this ordering." zh="按概率为选中通道排序，对前缀长度做二分搜索，得到此排序下保留的坐标。" /></p>
      </section>
    </div>
  </figure>;
}
