'use client';

import { useTheme } from 'next-themes';
import { RemotionStage, type RemotionAct } from '../remotion-stage';
import { MethodCanvas } from '../paper-figures/method-canvas';
import { Localized, useLanguage } from '../language';
import { Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';

const ACTS: readonly RemotionAct[] = [
  {
    id: 'denoise',
    frame: 0,
    endFrame: 89,
    label: { en: "Denoise", zh: "去噪" },
    summary: {
      en: 'Early reverse ODE steps resolve low-frequency global pose from an unmodified Gaussian seed z_T',
      zh: '前段逆向去噪在未篡改的高斯种子 z_T 上先行收敛低频空间拓扑与主体朝向',
    },
  },
  {
    id: 'inject',
    frame: 90,
    endFrame: 179,
    label: { en: "Write", zh: "写入" },
    summary: {
      en: 'Step τ replaces the mid-frequency annulus with conjugate-symmetric W(ω) = W*(−ω) while keeping DC core (1−M)',
      zh: '第 τ 步在环形掩码 M 内写入共轭对称频谱 W(ω) = W*(−ω)，完整保留中心低频核 (1−M)',
    },
  },
  {
    id: 'orthogonal',
    frame: 180,
    endFrame: 269,
    label: { en: "Guide", zh: "引导" },
    summary: {
      en: 'Projects out text-subspace component Π_Bt(Δwm) and throttles step weight by curvature factor exp(−κ_t)',
      zh: '实时消去文本切子空间投影 Π_Bt(Δwm)，并按局部流形曲率因子 exp(−κ_t) 调节引导步长',
    },
  },
  {
    id: 'invert',
    frame: 270,
    endFrame: 359,
    label: { en: "Read back to the ring", zh: "回读频带" },
    summary: {
      en: 'Null-prompt deterministic inversion traces x_0 back to step τ to evaluate masked spectral alignment',
      zh: '仅凭空提示词 ∅ 将生成图像沿确定性轨迹逆向反演回第 τ 步，在掩码环带内比对恢复频谱',
    },
  },
] as const;

export function TideProcess() {
  const [readback, setReadback] = useState(false);
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();
  const zh = language === 'zh';

  return (
    <RemotionStage
      id="trajectory-figure"
      stageId="timing-study"
      className="tide-process"
      stageClassName="tide-field"
      stageData={{ 'data-direction': readback ? 'read' : 'generate' }}
      eyebrow={{ en: "Writing and reading a frequency ring", zh: "频域环的写入与核验" }}
      captionBody={{ en: "The dots represent frequency coordinates. The vector view shows how much of a proposed update remains after its component along recent text updates is removed.", zh: "圆点表示频率坐标。向量图展示扣除近期文本更新方向上的分量后，候选水印更新还剩多少。" }}
      acts={readback ? ACTS.slice(3) : ACTS.slice(0, 3)}
      durationInFrames={360}
      fps={30}
      width={480}
      height={270}
      inFrame={readback ? 270 : null}
      outFrame={readback ? 359 : 269}
      defaultReducedFrame={readback ? 300 : 225}
      component={MethodCanvas}
      inputProps={{ dark, zh, kind: 'tide' as const }}
      extraControls={({ seekTo, resume }) => (
        <>
          <button
            type="button"
            className="apple-visual-btn"
            aria-pressed={!readback} data-active={!readback}
            onClick={() => {
              setReadback(false);
              seekTo(0);
              resume();
            }}
          >
            <Play size={13} aria-hidden="true" />
            <span><Localized en="Generate" zh="生成" /></span>
          </button>
          <button
            type="button"
            className="apple-visual-btn"
            aria-pressed={readback} data-active={readback}
            onClick={() => {
              setReadback(true);
              seekTo(272);
              resume();
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span><Localized en="Read back" zh="反演" /></span>
          </button>
        </>
      )}
    />
  );
}
