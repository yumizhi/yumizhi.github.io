import { Localized } from '../language';
import './layered-diagrams.css';

export function SamDiagram() {
  return <figure id="handoff-figure" className="layer-diagram">
    <figcaption><Localized en="Accessible surrogate pool" zh="可访问的替代分类器" />
      <span>VGG16/19 · ResNet101/152 · DenseNet169/201</span>
    </figcaption>
    <div className="layer-fork">
      <section className="layer-blue"><h3><Localized en="Inner loop · Support set" zh="内层循环 · 支持集" /> Sᵢ</h3>
        <p>Gᵢⱼ = Σₛ wₛ ∇ₓ ℒₛ(xᵢⱼ)</p>
        <p><Localized en="K consensus updates produce the candidate" zh="K 次共识更新得到候选图" /> xᵢ,ₖ.</p>
      </section>
      <section className="layer-peach"><h3><Localized en="Outer loop · Held-out query" zh="外层循环 · 留一查询" /> qᵢ</h3>
        <p>∇ₓ ℒ<sub>qᵢ</sub>(xᵢ,ₖ)</p>
        <p><Localized en="Evaluate the candidate and apply the query gradient at the saved input" zh="评估候选图，将查询梯度用于保留的输入" /> xᵢ.</p>
      </section>
    </div>
    <section className="layer-sage"><h3><Localized en="Exact spatial ℓ₀ / ℓ∞ projection" zh="精确空间 ℓ₀ / ℓ∞ 投影" /> ℘<sub>k,ε</sub></h3>
      <p>d̄<sub>p,c</sub> = clip(d<sub>p,c</sub>, −ε, ε)　·　S<sub>p</sub> = Σ<sub>c</sub> [d<sub>p,c</sub>² − (d<sub>p,c</sub> − d̄<sub>p,c</sub>)²]</p>
      <p><Localized en="Keep the k pixels with the greatest reduction in squared error. For ε < a < 2ε, pixel B saves more error." zh="保留平方误差降幅最大的 k 个像素。当 ε < a < 2ε，保留 B 能减少更多误差。" /></p>
      <div className="pixel-pair"><span>A　(a, 0, 0) → 2aε − ε²</span><strong>B　(ε, ε, ε) → 3ε²</strong></div>
    </section>
    <div className="layer-end"><Localized en="Final evaluation only · 6 independent unseen target classifiers" zh="仅用于最终评估 · 6 个未参与优化的独立分类器" /></div>
  </figure>;
}
