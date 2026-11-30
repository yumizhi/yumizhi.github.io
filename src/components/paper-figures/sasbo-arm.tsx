'use client';

import { ArrowRight } from 'lucide-react';
import { Localized } from '../language';
import './evidence-figure.css';
import './sasbo-arm.css';

// Schematic values show how the same uniform draws are compared against both tails.
const samples = [
  { id: 'a', p: .62, u: .17 },
  { id: 'b', p: .34, u: .76 },
  { id: 'c', p: .54, u: .46 },
  { id: 'd', p: .28, u: .87 },
  { id: 'e', p: .71, u: .35 },
  { id: 'f', p: .42, u: .52 },
];

export function SasboArm() {
  return <figure id="mask-figure" className="paper-evidence-figure arm-figure">
    <h3><Localized en="One draw, two mask evaluations" zh="一次随机抽样，两次掩码评估" /></h3>
    <div className="arm-board">
      <div className="arm-lanes">
        <div className="arm-draw-row">
          <span className="figure-label"><Localized en="Shared draw" zh="共享抽样" /></span>
          <div className="arm-samples">
            {samples.map(({ id, u }) => (
              <span className="arm-track" key={id}>
                <i className="arm-dot" style={{ left: u * 100 + '%' }} />
              </span>
            ))}
          </div>
        </div>
        {(['lower', 'upper'] as const).map(tail => (
          <div className="arm-mask-row" data-tail={tail} key={tail}>
            <span className="figure-label"><Localized en={tail === 'lower' ? 'Lower-tail mask' : 'Upper-tail mask'} zh={tail === 'lower' ? '低端掩码' : '高端掩码'} /></span>
            <div className="arm-samples">
              {samples.map(({ id, p, u }) => {
                const selected = tail === 'lower' ? u < p : u > 1 - p;
                return (
                  <span className="arm-track" data-selected={selected} key={id}>
                    <span className="arm-gate" style={{ width: p * 100 + '%' }} />
                    <i className="arm-dot" style={{ left: u * 100 + '%' }} />
                  </span>
                );
              })}
            </div>
            <div className="arm-loss">
              <ArrowRight size={13} aria-hidden="true" />
              <span>{tail === 'lower' ? 'L₋' : 'L₊'}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="arm-readout">
        <span><Localized en="Same classifier" zh="同一个分类器" /></span>
        <span className="arm-estimate">
          <span>L₊ − L₋</span>
          <small><Localized en="× centered draw" zh="× 居中的随机样本" /></small>
        </span>
        <div className="arm-update">
          <ArrowRight size={13} /><Localized en="Update selection probabilities" zh="更新坐标选择概率" />
        </div>
      </div>
    </div>
    <figcaption><Localized
      en="The dot stays at the same position in both masks. It selects a coordinate when it falls inside the shaded tail."
      zh="同一列的圆点在两张掩码里保持原位置。圆点落在阴影尾部时，该坐标被选中。"
    /></figcaption>
  </figure>;
}
