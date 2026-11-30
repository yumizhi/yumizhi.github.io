'use client';

import { useTheme } from 'next-themes';
import { RemotionStage, type RemotionAct } from '../remotion-stage';
import { MethodCanvas } from '../paper-figures/method-canvas';
import { useLanguage } from '../language';

const ACTS: readonly RemotionAct[] = [
  {
    id: 'ep1',
    frame: 0,
    endFrame: 99,
    label: { en: "First episode", zh: "第一轮" },
    summary: {
      en: 'Inner support set S_i sums normalized gradients before sign() to cancel single-model curvature noise',
      zh: '内层支持集 S_i 先对归一化输入梯度加权求和再取符号，抵消单一架构特有的高频梯度振荡',
    },
  },
  {
    id: 'ep2',
    frame: 100,
    endFrame: 199,
    label: { en: "Rotate query", zh: "交换查询模型" },
    summary: {
      en: 'Frozen surrogates rotate roles: held-out query q_i evaluates cross-architecture direction at proposal x_{i,K}',
      zh: '冻结权重并轮换角色：未参与内层的查询模型 q_i 在候选点 x_{i,K} 处检验更新方向是否具备跨架构泛化性',
    },
  },
  {
    id: 'project',
    frame: 200,
    endFrame: 299,
    label: { en: "Project pixels", zh: "像素投影" },
    summary: {
      en: 'Solves min ‖v_i − z‖_F² in closed form by retaining the k spatial pixels with largest clipped savings S_p',
      zh: '按空间位置可加分解闭式求解 min ‖v_i − z‖_F²，动态保留三通道截断净收益 S_p 最大的前 k 个像素',
    },
  },
] as const;

export function SamDiagram() {
  const dark = useTheme().resolvedTheme === 'dark';
  const { language } = useLanguage();
  const zh = language === 'zh';

  return (
    <RemotionStage
      id="handoff-figure"
      eyebrow={{ en: "A held-out model changes roles", zh: "留出模型的角色轮换" }}
      captionBody={{ en: "Two support models propose a change and a third evaluates it. In the last frame a four-position budget illustrates how projection selects complete spatial pixels.", zh: "两个支持模型提出更新，第三个模型负责评估。最后一幕用四个位置的预算，说明投影如何选择完整的空间像素。" }}
      acts={ACTS}
      durationInFrames={300}
      fps={30}
      width={480}
      height={270}
      defaultReducedFrame={255}
      component={MethodCanvas}
      inputProps={{ dark, zh, kind: 'sam' as const }}
    />
  );
}
