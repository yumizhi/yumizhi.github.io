'use client';

import { useState } from 'react';
import { Localized, useLanguage } from '../language';
import { asset } from '@/lib/paths';

// TIDE Table 3, mean TPR at 1% FPR over the seven edits.
const timing = [
  [5, 90.6, 92.9, 87.2],
  [15, 93.6, 91.8, 93.8],
  [25, 94.7, 93.5, 95.7],
  [35, 98.6, 96.4, 98.3],
  [45, 71.2, 27.1, 93.0],
] as const;

export function TimingStudy() {
  const [index, setIndex] = useState(3);
  const { language } = useLanguage();
  const [step, tpr, rotation, jpeg] = timing[index];
  return (
    <figure className="timing-study" id="tide-tau-explorer">
      <figcaption>
        <Localized en="Mean detection across seven edits" zh="七种图像编辑下的平均检出率" />
      </figcaption>
      <div
        className="timing-bars"
        role="group"
        aria-label={language === 'zh' ? '选择注入步' : 'Choose injection step'}
      >
        {timing.map(([n, value], i) => (
          <button key={n} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            <span className="timing-scale">
              <span className="timing-mark" style={{ height: `${value}%` }}>
                <span>{value}%</span>
              </span>
            </span>
            <b>
              <span className="sr-only">
                <Localized en="Step " zh="注入步 " />
              </span>
              {n}
            </b>
          </button>
        ))}
      </div>
      <p aria-live="polite">
        <Localized
          en={`Step ${step} · ${tpr}% mean detection at 1% FPR. Rotation ${rotation}% · JPEG ${jpeg}%.`}
          zh={`第 ${step} 步 · 误报率为 1% 时，平均检出率为 ${tpr}%。旋转 ${rotation}% · JPEG ${jpeg}%。`}
        />
      </p>
      <a href={asset('/files/tide-neurips-2026.pdf') + '#page=8'}>
        <Localized en="Source · Table 3" zh="数据来源 · 表 3" />
      </a>
    </figure>
  );
}
