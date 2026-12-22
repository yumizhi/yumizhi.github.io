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

const maxHigh = Math.max(...targets.map(([, high]) => high));
const maxLow = Math.max(...targets.map(([, , low]) => low));

function MetricCell({ value, isBest }: { value: number; isBest: boolean }) {
  return (
    <td style={{ paddingBlock: '.58rem', paddingInlineStart: '1rem', verticalAlign: 'middle' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.28rem' }}>
        {isBest ? (
          <strong style={{ fontWeight: 700, color: 'var(--figure-accent)', fontVariantNumeric: 'tabular-nums' }}>
            {value.toFixed(1)}%
          </strong>
        ) : (
          <span style={{ fontWeight: 460, color: 'var(--figure-ink)', fontVariantNumeric: 'tabular-nums' }}>
            {value.toFixed(1)}%
          </span>
        )}
        <span
          aria-hidden="true"
          style={{
            display: 'block',
            width: 'min(100%, 7.5rem)',
            height: '4px',
            borderRadius: '999px',
            background: 'color-mix(in srgb, var(--figure-ink) 8%, transparent)',
            overflow: 'hidden',
          }}
        >
          <span
            className="sam-transfer-bar"
            aria-hidden="true"
            style={{
              display: 'block',
              height: '100%',
              marginLeft: 'auto',
              borderRadius: '999px',
              width: `${Math.min(100, value)}%`,
              background: isBest
                ? 'var(--figure-accent)'
                : 'color-mix(in srgb, var(--figure-accent) 42%, var(--figure-muted))',
            }}
          />
        </span>
      </div>
    </td>
  );
}

export function SamTransfer() {
  return <figure className="paper-evidence-figure sam-transfer" id="sam-transfer">
    <table style={{ fontVariantNumeric: 'tabular-nums' }}>
      <caption><Localized en="Transfer to six independent ImageNet classifiers" zh="在六个独立 ImageNet 分类器上的迁移结果" /></caption>
      <thead style={{ borderTop: '1.5px solid var(--figure-ink)', borderBottom: '1px solid var(--figure-edge)' }}>
        <tr>
          <th scope="col" style={{ paddingBlock: '.62rem', verticalAlign: 'bottom', color: 'var(--figure-ink)', fontWeight: 600 }}>
            <Localized en="Target model" zh="目标模型" />
          </th>
          <th scope="col" style={{ paddingBlock: '.62rem', paddingInlineStart: '1rem', verticalAlign: 'bottom' }}>
            <span style={{ color: 'var(--figure-ink)', fontWeight: 600 }}>ε = 255</span>
            <br />
            <span style={{ fontSize: '.78em', color: 'var(--figure-muted)', fontWeight: 480 }}>ℓ₀ = 400</span>
          </th>
          <th scope="col" style={{ paddingBlock: '.62rem', paddingInlineStart: '1rem', verticalAlign: 'bottom' }}>
            <span style={{ color: 'var(--figure-ink)', fontWeight: 600 }}>ε = 16</span>
            <br />
            <span style={{ fontSize: '.78em', color: 'var(--figure-muted)', fontWeight: 480 }}>ℓ₀ = 3000</span>
          </th>
        </tr>
      </thead>
      <tbody style={{ borderBottom: '1.5px solid var(--figure-ink)' }}>
        {targets.map(([model, high, low], index) => (
          <tr
            key={model}
            style={index > 0 ? { borderTop: '1px solid color-mix(in srgb, var(--figure-edge) 55%, transparent)' } : undefined}
          >
            <th scope="row" style={{ paddingBlock: '.58rem', fontWeight: 520, color: 'var(--figure-ink)' }}>{model}</th>
            <MetricCell value={high} isBest={high === maxHigh} />
            <MetricCell value={low} isBest={low === maxLow} />
          </tr>
        ))}
      </tbody>
    </table>
    <figcaption><Localized
      en="Attack success rates for SAM on the six evaluation-only targets in Table I. The two experiments use different amplitude limits and different numbers of changed pixels. Bold marks the highest transfer rate in each column; bars share a 0–100% scale."
      zh="表 I 中仅用于评估的六个目标模型，表中为 SAM 的攻击成功率。两组实验的幅度上限和改动像素数均不同。粗体标出每列最高迁移率，条形按统一的 0–100% 刻度绘制。"
    />{' '}<a href={asset('/files/sparse-meta-learning-ijcnn-2024.pdf') + '#page=6'} target="_blank" rel="noreferrer">
      <Localized en="Paper, Tables II–III" zh="论文表 II–III" /></a></figcaption>
  </figure>;
}
