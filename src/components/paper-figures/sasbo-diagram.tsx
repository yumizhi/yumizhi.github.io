'use client';

import { useTheme } from 'next-themes';
import { RemotionStage, type RemotionAct } from '../remotion-stage';
import { MethodCanvas } from '../paper-figures/method-canvas';
import { useLanguage } from '../language';

const ACTS: readonly RemotionAct[] = [
  {
    id: 'arm',
    frame: 0,
    endFrame: 99,
    label: { en: "Pair masks", zh: "成对掩码" },
    summary: {
      en: 'Couples binary gates M⁻ = 1[u < p] and M⁺ = 1[u > 1 − p] through a shared uniform draw u ~ U(0,1)',
      zh: '通过同一次均匀抽样 u ~ U(0,1) 耦合对偶二值掩码 M⁻ 与 M⁺，在整张掩码上估计离散坐标梯度',
    },
  },
  {
    id: 'amplitude',
    frame: 100,
    endFrame: 199,
    label: { en: "Fit amplitudes", zh: "调整幅度" },
    summary: {
      en: 'Holds binary support M fixed while refining continuous amplitudes E ∈ [−ε, +ε] on active coordinates',
      zh: '保持当前二值掩码 M 固定，仅在已打开的坐标子集上沿输入梯度优化有界连续幅度 E ∈ [−ε, +ε]',
    },
  },
  {
    id: 'prune',
    frame: 200,
    endFrame: 299,
    label: { en: "Prune", zh: "剪枝" },
    summary: {
      en: 'Orders active coordinates by p_j = σ(φ_j) and halves prefix length logarithmically to remove scaffolding gates',
      zh: '按伯努利选中概率 p_j = σ(φ_j) 降序排列，对前缀长度执行对数二分搜索以剥离早期过渡坐标',
    },
  },
] as const;

export function SasboDiagram() {
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();
  const zh = language === 'zh';

  return (
    <RemotionStage
      id="mask-figure"
      eyebrow={{ en: "Choosing coordinates and amplitudes", zh: "选择位置与幅度" }}
      captionBody={{ en: "In this example the two bars share one uniform draw. A coordinate changes only when its mask is on. The last stage tests prefixes of the ranked coordinates.", zh: "示例中的两条数轴共享一次均匀抽样。坐标只有在开关打开时才发生变化。最后一步检验按概率排序的坐标前缀。" }}
      acts={ACTS}
      durationInFrames={300}
      fps={30}
      width={480}
      height={270}
      defaultReducedFrame={275}
      component={MethodCanvas}
      inputProps={{ dark, zh, kind: 'sasbo' as const }}
    />
  );
}
