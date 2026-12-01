import { asset } from '@/lib/paths';
import { Localized as T } from '../language';

const strategies = [
  ['clean', 'Reference', '无水印参照'],
  ['none', 'No auxiliary guidance', '不加辅助引导'],
  ['fixed', 'Fixed guidance', '固定引导'],
  ['adaptive', 'TIDE', 'TIDE'],
];

export function GuidanceComparison() {
  return <figure className="guidance-comparison" id="trajectory-figure">
    <h4><T en="The same scene under three guidance rules" zh="同一场景，三种写入后引导策略"/></h4>
    <div className="guidance-plates">
      {strategies.map(([key,en,zh]) => <div key={key} className="guidance-column">
        <strong><T en={en} zh={zh}/></strong>
        <div className="guidance-image">
          <img src={asset('/images/tide-paper/desk-guidance-' + key + '.webp')} width="270" height="270" loading="lazy" alt={en + ' · girl at a desk'}/>
          {key === 'clean' && <span className="detail-window" aria-hidden="true"/>}
        </div>
        {key === 'clean'
          ? <span className="guidance-detail-label"><T en="Detail · difference from reference" zh="框选局部 · 与参照图的差异"/></span>
          : <img className="guidance-difference" src={asset('/images/tide-paper/desk-guidance-' + key + '-detail.webp')} width="234" height="204" loading="lazy" alt={en + ' · high-frequency difference in the outlined region'}/>}
      </div>)}
    </div>
    <figcaption><T en="The seated figure and desk retain a similar layout. Look at their outlines in the detail maps. Each map compares high-frequency image detail with the unmarked reference. The paper clips and normalizes the colors for display. This comparison illustrates the combined guidance rule, including both direction and weight."
      zh="三种策略生成的书桌和人物布局接近。局部差异图可以看清人物和桌沿的轮廓发生了哪些变化。每幅图都与同一张无水印参照比较高频细节，颜色经过分位裁剪和归一化。这个对照展示了方向与权重共同作用后的结果。"/>{' '}
      <a href={asset('/files/tide-neurips-2026.pdf')+'#page=24'}><T en="Fig. 14" zh="图 14"/></a>{' · '}
      <a href={asset('/files/tide-neurips-2026.pdf')+'#page=26'}><T en="Fig. 19" zh="图 19"/></a>
    </figcaption>
  </figure>;
}
