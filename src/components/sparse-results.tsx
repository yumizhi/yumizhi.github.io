import { Localized } from './language';
import { asset } from '@/lib/paths';
import './sparse-results.css';

// Tables 1 and 3, CIFAR-10. l0 counts nonzero tensor entries.
const methods = [
  ['PGD-ℓ₀ + ℓ∞', 48.01, 54.03], ['SparseFool', 22.03, null],
  ['GreedyFool', 12.29, 48.99], ['SASBO', 3.95, 14.88],
] as const;

export function SparseResults() {
  return <figure className="sparse-count-figure detail-text">
    <table>
      <caption><Localized en="Tables 1 and 3 · How many colour entries changed" zh="表 1、3 · 平均改动了多少个颜色通道值"/></caption>
      <thead><tr><th scope="col"><Localized en="Method" zh="方法"/></th><th scope="col"><Localized en="Any wrong class" zh="任意错误类别"/></th><th scope="col"><Localized en="Specified class" zh="指定类别"/></th></tr></thead>
      <tbody>{methods.map(([label,untargeted,targeted])=><tr key={label}>
        <th scope="row">{label}</th>
        {[untargeted,targeted].map((n,i)=><td key={i}>
          {n===null ? '—' : <><span>{n.toFixed(2)}</span><i aria-hidden="true" style={{width:(100*n/60)+'%'}} /></>}
        </td>)}
      </tr>)}</tbody>
    </table>
    <figcaption><Localized en="CIFAR-10, ε = 255. Every reported setting reached 100% success. Each bar uses the same scale, from zero to 60 changed entries. The dash marks a comparison the paper did not report." zh="CIFAR-10，ε = 255。表内各组报告的改判成功率均为 100%。横条共用 0 至 60 个改动坐标的刻度；横杠表示论文没有报告该项对照。"/>{' '}<a href={asset('/files/sasbo-pakdd-2024.pdf')}><Localized en="Original tables" zh="论文原表"/></a></figcaption>
  </figure>;
}

// Transposed from Tables 1–4 so that each self-contained row fits a phone.
const amplitudeSweep = [
  ['CIFAR-10', false, ['3.95', '7.90', '144.21']],
  ['CIFAR-10', true, ['14.88', '29.94', '324.14']],
  ['ImageNet', false, ['50.87', '145.77', '1051.24']],
  ['ImageNet', true, ['272.95', '600.80', '4782.61']],
] as const;

export function SparseAmplitudeTable() {
  return <div className="tide-table-wrap detail-text parameter-table"><table>
    <caption><Localized en="Tables 1–4 · SASBO mean ℓ₀ under three amplitude caps" zh="表 1–4 · SASBO 在三个幅度上限下的平均 ℓ₀"/></caption>
    <thead><tr><th scope="col"><Localized en="Setting" zh="实验设置"/></th>{[255,100,10].map(e=><th scope="col" key={e}>ε = {e}</th>)}</tr></thead>
    <tbody>{amplitudeSweep.map(([data,targeted,results])=><tr key={data+targeted}><th scope="row">{data}<br/>
      {targeted ? <Localized en="Targeted" zh="定向"/> : <Localized en="Untargeted" zh="非定向"/>}</th>{results.map((r,i)=><td key={i}>{r}</td>)}</tr>)}</tbody>
  </table><p><Localized en="Mean number of nonzero image entries. SASBO recorded 100% success in all twelve settings. Targeted and untargeted comparisons used the same amplitude caps on their respective datasets." zh="数值为图像非零改动坐标数的均值。SASBO 在这十二个设置的成功率均为 100%。同一数据集的定向与非定向实验采用相同的幅度上限。"/></p></div>;
}
