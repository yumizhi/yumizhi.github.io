import { asset } from '@/lib/paths';
import { Localized } from '../language';
import './evidence-figure.css';

const targets = [
  ['InceptionV3', 34.7, 19.5],
  ['ResNet50', 48.5, 23.2],
  ['DenseNet161', 37.2, 20.2],
  ['GoogLeNet', 40.5, 25.3],
  ['MobileNetV2', 45.5, 24.3],
  ['MnasNet1_0', 38.5, 24.6],
] as const;

export function SamTransfer() {
  return <figure className="paper-evidence-figure sam-transfer" id="sam-transfer">
    <table>
      <caption><Localized en="Transfer to six independent ImageNet classifiers" zh="在六个独立 ImageNet 分类器上的迁移结果" /></caption>
      <thead><tr>
        <th scope="col"><Localized en="Target model" zh="目标模型" /></th>
        <th scope="col">ε = 255<br /><span>ℓ₀ = 400</span></th>
        <th scope="col">ε = 16<br /><span>ℓ₀ = 3000</span></th>
      </tr></thead>
      <tbody>{targets.map(([model, high, low]) => <tr key={model}>
        <th scope="row">{model}</th><td>{high.toFixed(1)}%</td><td>{low.toFixed(1)}%</td>
      </tr>)}</tbody>
    </table>
    <figcaption><Localized
      en="Attack success rates for SAM on the six evaluation-only targets in Table I. The two experiments use different amplitude limits and different numbers of changed pixels."
      zh="表 I 中仅用于评估的六个目标模型。表中为 SAM 的攻击成功率。两组实验的幅度上限和改动像素数均不同。"
    />{' '}<a href={asset('/files/sparse-meta-learning-ijcnn-2024.pdf') + '#page=6'} target="_blank" rel="noreferrer">
      <Localized en="Paper, Tables II–III" zh="论文表 II–III" /></a></figcaption>
  </figure>;
}
