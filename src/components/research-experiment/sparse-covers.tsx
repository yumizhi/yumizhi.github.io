import { Localized } from '../language';
import { SasboCover } from '../home/research-plates';
import './sparse-covers.css';

const steps = [
  ['Surrogate support (4)', '替代支持组 (4)'],
  ['Held-out query (1)', '留一查询 (1)'],
  ['ℓ₀ / ℓ∞ projection', 'ℓ₀ / ℓ∞ 投影'],
  ['Unseen targets (6)', '独立目标 (6)'],
];

export function SparseStudyCover({ study }: { study: 'sasbo' | 'sam' }) {
  if (study === 'sasbo') return <SasboCover />;
  return <ol className="sam-cover">{steps.map(([en, zh], index) =>
    <li key={en}>
      <span className="sam-step-index" aria-hidden="true">{index + 1}</span>
      <span className="sam-step-label"><Localized en={en} zh={zh} /></span>
    </li>)}</ol>;
}
