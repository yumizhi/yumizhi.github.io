'use client';

import { useState } from 'react';
import { Localized, useLanguage } from './language';
import './pedagogical-schematics.css';

/* ============================================================================
   1. TIDE Paradigm Comparison (Post-hoc vs Initial-Noise vs Mid-Step TIDE)
   ============================================================================ */
export function TideParadigmCompare() {
  const rows = [
    {
      tag: { en: 'Post-Processing (Pixel / DCT)', zh: '事后像素 / 传统频域水印' },
      flow: [
        { en: 'Clean Generation x₀', zh: '生成完整图像 x₀', tone: 'neutral' },
        { en: 'Add Post-Hoc Mark +δ', zh: '叠加事后微弱扰动 +δ', tone: 'neutral' },
        { en: 'Crop / Blur / JPEG', zh: '裁剪 · 模糊 · 有损重压缩', tone: 'warn' },
      ],
      verdict: { en: 'Layout intact, mark wiped (TPR 0.09–0.68)', zh: '构图不变，但受攻击后信号大面积擦除' },
      state: 'fragile',
    },
    {
      tag: { en: 'Initial-Noise Write (Tree-Ring, t = T)', zh: '初始噪声写入 (Tree-Ring, t = T)' },
      flow: [
        { en: 'Overwrite z_T Ring', zh: '覆写初始噪声 z_T 频谱', tone: 'accent' },
        { en: '50 Amplifying Steps', zh: '50 步非线性轨迹放大', tone: 'warn' },
        { en: 'Shifted Scene Pose x₀′', zh: '主体朝向与构图发生偏移', tone: 'warn' },
      ],
      verdict: { en: 'Survives edits, alters original composition', zh: '抗攻击强，但破坏同种子原始构图 (PSNR 15.1 dB)' },
      state: 'drifted',
    },
    {
      tag: { en: 'Mid-Trajectory + Π⊥ Guidance (TIDE, t = τ)', zh: '中段注入 + 正交引导 (TIDE, t = τ)' },
      flow: [
        { en: 'Lock Coarse Pose (T → τ)', zh: '前段锁定全局构图 (T → τ)', tone: 'neutral' },
        { en: 'Fourier Ring + c_wm', zh: '第 τ 步写入环带与辅助条件', tone: 'accent' },
        { en: 'Orthogonal Π⊥ (τ → 0)', zh: '正交补空间无冲突引导', tone: 'good' },
      ],
      verdict: { en: 'Preserves pose (24.5 dB) & 0.986 attacked TPR', zh: '兼顾构图保真 (24.5 dB) 与攻击鲁棒性 (TPR 0.986)' },
      state: 'optimal',
    },
  ] as const;

  return (
    <figure className="ped-figure" id="tide-paradigm-compare">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Intuition · Three Watermarking Paradigms Compared" zh="直觉对比 · 三代图像水印范式的核心矛盾" />
          </span>
          <h4>
            <Localized
              en="Why where you inject along the denoising trajectory changes everything"
              zh="为什么“在去噪轨迹的哪一刻介入”直接决定了保真度与鲁棒性的上限"
            />
          </h4>
        </div>
        <div className="ped-paradigm-rows">
          {rows.map(row => (
            <div className="ped-paradigm-row" key={row.tag.en} data-state={row.state}>
              <div className="ped-paradigm-label">
                <strong><Localized {...row.tag} /></strong>
              </div>
              <div className="ped-paradigm-chain">
                {row.flow.map((node, idx) => (
                  <div className="ped-chain-item" key={node.en}>
                    <span className={`ped-node ped-node--${node.tone}`}><Localized {...node} /></span>
                    {idx < row.flow.length - 1 && <i className="ped-arrow" aria-hidden="true">→</i>}
                  </div>
                ))}
              </div>
              <div className="ped-paradigm-verdict">
                <Localized {...row.verdict} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <Localized
          en="Comparing post-hoc pixel perturbation, initial-noise overwriting (t = T), and TIDE’s mid-trajectory injection with orthogonal subspace guidance (t = τ)."
          zh="对比事后像素叠加、初始高斯噪声覆写（t = T）与 TIDE 中段频域写入配合正交补空间引导（t = τ）在信号演化上的本质差异。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   2. TIDE Interactive Injection-Step τ Explorer (Notion Hyperparameter Style!)
   ============================================================================ */
const TAU_STOPS = [
  {
    tau: 'τ = 48 (≈ 0.96T)',
    label: { en: 'Too Early (Near Noise)', zh: '过早介入 (近似纯噪声)' },
    psnr: '16.4 dB',
    clip: '0.371',
    tpr: '0.989',
    fidelityPct: 34,
    robustPct: 99,
    note: {
      en: 'High-noise latents have not formed object boundaries yet; replacing mid-band frequencies rotates global layout much like Tree-Ring.',
      zh: '此时潜变量尚处于高方差混沌态，全局轮廓尚未凝聚；改写中频环带会被后续四十余步去噪持续放大，导致主体朝向偏移。',
    },
  },
  {
    tau: 'τ = 35 (0.70T · TIDE)',
    label: { en: 'Sweet Spot (Coarse Locked)', zh: '黄金窗口 (粗构图已定型)' },
    psnr: '24.53 dB',
    clip: '0.403',
    tpr: '0.986',
    fidelityPct: 92,
    robustPct: 98,
    note: {
      en: 'Low-frequency pose and camera framing are already settled, while 35 remaining steps weave the ring deeply into multi-scale semantic textures.',
      zh: '低频空间构图与镜头姿态已稳定成形，同时剩余 35 步正交引导足以将频域水印深度编织进中高频结构特征，抵御裁剪与重压缩。',
    },
  },
  {
    tau: 'τ = 20 (0.40T)',
    label: { en: 'Late Mid-Trajectory', zh: '偏晚介入 (中后段微调期)' },
    psnr: '26.8 dB',
    clip: '0.405',
    tpr: '0.874',
    fidelityPct: 96,
    robustPct: 84,
    note: {
      en: 'Visual similarity to the unmarked image rises further, but fewer remaining U-Net steps reduce robustness under combined rotation + crop edits.',
      zh: '画面与无水印原图几乎肉眼难辨，但剩余去噪步数减半，水印向深层局部几何结构渗透不足，面对旋转与复合裁剪时检出率开始回落。',
    },
  },
  {
    tau: 'τ = 5 (0.10T)',
    label: { en: 'Too Late (Surface Texture)', zh: '过晚介入 (仅剩表层纹理)' },
    psnr: '28.9 dB',
    clip: '0.406',
    tpr: '0.542',
    fidelityPct: 99,
    robustPct: 48,
    note: {
      en: 'At near-zero noise scales, Fourier injection degenerates toward a shallow post-hoc perturbation easily stripped by blur and JPEG quantization.',
      zh: '临近去噪终点时噪声尺度极小，频域替换退化为浅表高频纹波，稍微经过高斯模糊或有损 JPEG 量化便会大量流失。',
    },
  },
] as const;

export function TideTauTradeoffExplorer() {
  const [idx, setIdx] = useState(1);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = TAU_STOPS[idx];

  return (
    <figure className="ped-figure" id="tide-tau-explorer">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Hyperparameter Intuition · Choosing Injection Step τ" zh="超参直觉剖析 · 为什么注入时刻 τ 不能太早也不能太晚？" />
          </span>
          <h4>
            <Localized
              en="Interactive trade-off along a 50-step denoising trajectory"
              zh="50 步采样轨迹上“构图锁定度”与“抗攻击存活率”的消长规律"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '选择注入步 τ' : 'Select injection step tau'}>
          {TAU_STOPS.map((stop, i) => (
            <button
              key={stop.tau}
              type="button"
              className="ped-tab"
              data-active={i === idx || undefined}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              <strong>{stop.tau}</strong>
              <small><Localized {...stop.label} /></small>
            </button>
          ))}
        </div>

        <div className="ped-tau-grid">
          <div className="ped-tau-bars">
            <div className="ped-meter-row">
              <div className="ped-meter-top">
                <span><Localized en="Reference Layout Fidelity (PSNR / CLIP)" zh="相对于无水印原图的构图保真度 (PSNR / CLIP)" /></span>
                <strong>{cur.psnr} · CLIP {cur.clip}</strong>
              </div>
              <div className="ped-meter-track">
                <div className="ped-meter-fill ped-meter-fill--indigo" style={{ width: `${cur.fidelityPct}%` }} />
              </div>
            </div>

            <div className="ped-meter-row">
              <div className="ped-meter-top">
                <span><Localized en="7-Attack Robustness (TPR @ 1% FPR)" zh="七类图像失真下的水印存活率 (TPR @ 1% FPR)" /></span>
                <strong>{cur.tpr}</strong>
              </div>
              <div className="ped-meter-track">
                <div className="ped-meter-fill ped-meter-fill--plum" style={{ width: `${cur.robustPct}%` }} />
              </div>
            </div>
          </div>

          <div className="ped-tau-insight" aria-live="polite">
            <p><Localized {...cur.note} /></p>
          </div>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Step τ controls the phase transition between layout formation (T → τ) and guided watermark propagation (τ → 0). Around τ ≈ 0.7T, both objectives sit on their high plateau simultaneously."
          zh="注入时刻 τ 决定了“构图自然凝聚期 (T → τ)”与“水印正交传播期 (τ → 0)”的分界点：在 τ ≈ 0.7T 附近，保真度与抗攻击鲁棒性同时处于高水平平台区。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   3. SASBO ARM Antithetic Interval Schematic (Visualizing [0, p] vs [1-p, 1])
   ============================================================================ */
export function SasboArmIntervalSchematic() {
  const [prob, setProb] = useState<'low' | 'mid' | 'high'>('low');
  const { language } = useLanguage();
  const zh = language === 'zh';

  const pVal = prob === 'low' ? 0.22 : prob === 'mid' ? 0.5 : 0.84;
  const leftEnd = pVal * 100;
  const rightStart = (1 - pVal) * 100;

  return (
    <figure className="ped-figure" id="sasbo-arm-intervals">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Mathematical Intuition · Why ARM Needs Zero Learned Baseline" zh="数学直觉 · 为什么 ARM 不需要基线网络就能自动降方差？" />
          </span>
          <h4>
            <Localized
              en="Coupling M⁻ = 1[u < p] and M⁺ = 1[u > 1 − p] on the unit interval u ∈ [0, 1]"
              zh="单位区间 u ∈ [0, 1] 上的对偶掩码重叠抵消机制"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换选中概率 p' : 'Select probability regime'}>
          <button type="button" className="ped-tab" data-active={prob === 'low' || undefined} aria-pressed={prob === 'low'} onClick={() => setProb('low')}>
            <strong>p = 0.22 (p &lt; ½)</strong>
            <small><Localized en="Mostly inactive gate" zh="倾向关闭的候选坐标" /></small>
          </button>
          <button type="button" className="ped-tab" data-active={prob === 'mid' || undefined} aria-pressed={prob === 'mid'} onClick={() => setProb('mid')}>
            <strong>p = 0.50 (p = ½)</strong>
            <small><Localized en="Maximum uncertainty" zh="最不确定的边界坐标" /></small>
          </button>
          <button type="button" className="ped-tab" data-active={prob === 'high' || undefined} aria-pressed={prob === 'high'} onClick={() => setProb('high')}>
            <strong>p = 0.84 (p &gt; ½)</strong>
            <small><Localized en="Nearly settled active gate" zh="已趋于保留的核心坐标" /></small>
          </button>
        </div>

        <div className="ped-interval-box">
          <div className="ped-interval-row">
            <span>M⁻ = 1[u &lt; p]</span>
            <div className="ped-unit-bar">
              <div className="ped-bar-active ped-bar-active--indigo" style={{ left: 0, width: `${leftEnd}%` }}>
                {leftEnd >= 18 && <b>M⁻ = 1</b>}
              </div>
            </div>
          </div>

          <div className="ped-interval-row">
            <span>M⁺ = 1[u &gt; 1−p]</span>
            <div className="ped-unit-bar">
              <div className="ped-bar-active ped-bar-active--plum" style={{ left: `${rightStart}%`, width: `${leftEnd}%` }}>
                {leftEnd >= 18 && <b>M⁺ = 1</b>}
              </div>
            </div>
          </div>

          <div className="ped-interval-axis">
            <span>u = 0</span>
            <span>u = 0.5 (u − ½ = 0)</span>
            <span>u = 1</span>
          </div>

          <p className="ped-interval-caption" aria-live="polite">
            {prob === 'low' && (
              <Localized
                en="At p = 0.22: middle 56% of draws give M⁻ = M⁺ = 0, so F(M⁺) − F(M⁻) = 0! Only the two symmetric outer tails of width 0.22 produce nonzero gradient signal."
                zh="当 p = 0.22 时：中间多达 56% 的抽样区间上 M⁻ = M⁺ = 0，损失差精确归零！唯有左右两端各宽 0.22 的独占尾部才会产生有效梯度。"
              />
            )}
            {prob === 'mid' && (
              <Localized
                en="At p = 0.50: every draw flips exactly one of M⁻ or M⁺. Uncertain boundary gates receive 100% of the estimator’s attention to decide whether the coordinate belongs in the sparse support."
                zh="当 p = 0.50 时：左右区间在 u = 0.5 处刚好衔接，每一次抽样都恰好只激活其中一张掩码——梯度估计器的全部算力都集中用于裁决这些摇摆不定的边界坐标。"
              />
            )}
            {prob === 'high' && (
              <Localized
                en="At p = 0.84: the central 68% overlap has M⁻ = M⁺ = 1, so F(M⁺) − F(M⁻) = 0 again! Settled active coordinates stop injecting gradient noise into remaining searches."
                zh="当 p = 0.84 时：中间 68% 的重叠区间上 M⁻ = M⁺ = 1，两张掩码损失完全一致、差分再次精确归零！已确定保留的核心坐标不再向其他未决维度注入随机噪声。"
              />
            )}
          </p>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Whenever M⁻ and M⁺ evaluate to the same binary gate (both 0 for small p, or both 1 on the overlap for large p), their loss difference vanishes—automatically silencing settled coordinates."
          zh="无论 p 趋近于 0（中部同为 0）还是趋近于 1（中部重叠区同为 1），对偶掩码在一致区间上的损失差都会自动抵消为零，从而天然实现自适应方差削减。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   4. SAM Worked Pixel-Projection Paradox (1-Channel Spike vs 3-Channel Shift)
   ============================================================================ */
export function SamPixelSavingsSchematic() {
  return (
    <figure className="ped-figure" id="sam-pixel-paradox">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Worked Geometric Example · Why Naive Top-Gradient Picking Fails Under ℓ∞ Clipping" zh="几何算例拆解 · 为什么单通道峰值像素反而不如三通道均衡像素划算？" />
          </span>
          <h4>
            <Localized
              en="Comparing Pixel A (single huge channel spike) vs. Pixel B (three channels at ε) under |z − x|∞ ≤ ε"
              zh="在 |z − x|∞ ≤ ε 截断约束下对比像素 A（单通道尖峰）与像素 B（三通道协同满载）"
            />
          </h4>
        </div>

        <div className="ped-dual-cards">
          <div className="ped-subcard">
            <div className="ped-subcard-head">
              <strong><Localized en="Pixel A · Proposed Δ = (2.2ε, 0, 0)" zh="像素 A · 候选增量 Δ = (2.2ε, 0, 0)" /></strong>
              <span className="ped-badge ped-badge--muted">S_A = 3.40 ε²</span>
            </div>
            <div className="ped-rgb-bars">
              <div><span>R</span><div className="ped-rgb-track"><i style={{ width: '100%' }} /><b style={{ left: '45%' }} /></div><small>2.2ε → clip ε</small></div>
              <div><span>G</span><div className="ped-rgb-track"><i style={{ width: '2%' }} /></div><small>0.0ε</small></div>
              <div><span>B</span><div className="ped-rgb-track"><i style={{ width: '2%' }} /></div><small>0.0ε</small></div>
            </div>
            <p>
              <Localized
                en="Although R has a huge raw proposal (2.2ε), ℓ∞ clipping discards everything above ε! Keeping Pixel A still leaves (1.2ε)² = 1.44ε² unrecoverable clipping error, saving (2.2² − 1.2²)ε² = 3.40ε² only when a > 2ε—and at a = 1.6ε it saves just 2(1.6)ε² − ε² = 2.20ε²."
                zh="若候选值为 (1.6ε, 0, 0)，虽然单通道幅值看似突兀，但超出 ε 的 0.6ε 会被 ℓ∞ 硬截断丢弃！保留像素 A 实际挽回的平方误差仅为 2aε − ε² = 2.20ε²，其余两个通道名额完全闲置。"
              />
            </p>
          </div>

          <div className="ped-subcard ped-subcard--highlight">
            <div className="ped-subcard-head">
              <strong><Localized en="Pixel B · Proposed Δ = (+ε, −ε, +ε)" zh="像素 B · 候选增量 Δ = (+ε, −ε, +ε)" /></strong>
              <span className="ped-badge ped-badge--accent">S_B = 3.00 ε² ✓</span>
            </div>
            <div className="ped-rgb-bars">
              <div><span>R</span><div className="ped-rgb-track"><i style={{ width: '45%' }} /></div><small>+1.0ε (0 loss)</small></div>
              <div><span>G</span><div className="ped-rgb-track"><i style={{ width: '45%' }} /></div><small>−1.0ε (0 loss)</small></div>
              <div><span>B</span><div className="ped-rgb-track"><i style={{ width: '45%' }} /></div><small>+1.0ε (0 loss)</small></div>
            </div>
            <p>
              <Localized
                en="All three RGB channels sit inside [−ε, +ε] with zero clipping waste, costing the exact same 1 spatial pixel slot while saving ε² + ε² + ε² = 3.00ε² (beating Pixel A whenever a < 2ε!)."
                zh="R、G、B 三通道均刚好满载于合法区间 [−ε, +ε] 内，零截断损耗！在仅消耗同一个空间像素名额的前提下，完整挽回 3ε² 投影误差（只要 a < 2ε 即严格优于单通道尖峰像素 A）。"
              />
            </p>
          </div>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Spatial ℓ₀ budgets price pixels, not channels: closed-form scoring S_i = Σ [d² − (d − clip(d))²] automatically accounts for both multi-channel utilization and ℓ∞ truncation loss."
          zh="空间像素级预算按位置计费而非按通道计费：闭式收益公式 S_i 自动扣除了超出 ε 的无效截断部分，精准选出三通道综合贡献最大的像素。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   5. OriginMark Orthogonal Evidence Truth Matrix (Interactive 4 Scenarios)
   ============================================================================ */
const OM_SCENARIOS = [
  {
    id: 'official',
    label: { en: 'Signed TIDE Release', zh: '官方保护签发原图' },
    desc: {
      en: 'Downloaded directly from OriginMark Studio after TIDE generation and C2PA signing.',
      zh: '经 TIDE 原生水印生成并完成 C2PA 签后字节闭环复核的原始交付文件。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral (TIDE)', zh: '零比特频谱水印 (TIDE)' }, val: { en: 'Detected (D_wm = 0.18)', zh: '已检出 (D_wm = 0.18)' }, tone: 'good' },
      { name: { en: 'Multi-Bit Payload', zh: '多比特载荷令牌' }, val: { en: 'Verified Run Token', zh: '载荷令牌匹配' }, tone: 'good' },
      { name: { en: 'C2PA Manifest Hash', zh: 'C2PA 签名结构完整性' }, val: { en: 'Valid JUMBF Digest', zh: '签名哈希完好' }, tone: 'good' },
      { name: { en: 'X.509 Issuer Trust', zh: '签发者证书信任链' }, val: { en: 'Trusted Studio Root', zh: '命中受信根证书' }, tone: 'good' },
    ],
  },
  {
    id: 'social',
    label: { en: 'Social Media Re-upload', zh: '社交平台压缩转发图' },
    desc: {
      en: 'Shared via WeChat / X where container metadata is stripped and pixels undergo JPEG re-encoding.',
      zh: '图片经社交软件转发，全部容器级 C2PA 元数据被剥离且经历有损 JPEG 重压缩。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral (TIDE)', zh: '零比特频谱水印 (TIDE)' }, val: { en: 'Detected (D_wm = 0.27)', zh: '依然检出 (D_wm = 0.27)' }, tone: 'good' },
      { name: { en: 'Multi-Bit Payload', zh: '多比特载荷令牌' }, val: { en: 'Not Embedded', zh: '未运行 / 无载荷' }, tone: 'neutral' },
      { name: { en: 'C2PA Manifest Hash', zh: 'C2PA 签名结构完整性' }, val: { en: 'No Credential Present', zh: '无容器凭证 (已被剥离)' }, tone: 'neutral' },
      { name: { en: 'X.509 Issuer Trust', zh: '签发者证书信任链' }, val: { en: 'Not Evaluated', zh: '未评估' }, tone: 'neutral' },
    ],
  },
  {
    id: 'spoof',
    label: { en: 'Self-Signed Unmarked Photo', zh: '自签名外部无水印图' },
    desc: {
      en: 'An arbitrary third-party image wrapped in a cryptographically valid C2PA manifest signed by an unknown key.',
      zh: '外部普通照片被第三方使用自生成私钥封装了语法完全合法的 C2PA 清单。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral (TIDE)', zh: '零比特频谱水印 (TIDE)' }, val: { en: 'Absent (D_wm = 0.71)', zh: '未检出水印 (D_wm = 0.71)' }, tone: 'warn' },
      { name: { en: 'Multi-Bit Payload', zh: '多比特载荷令牌' }, val: { en: 'Absent', zh: '无匹配载荷' }, tone: 'warn' },
      { name: { en: 'C2PA Manifest Hash', zh: 'C2PA 签名结构完整性' }, val: { en: 'Bytes Match Signature', zh: '字节与该签名一致' }, tone: 'good' },
      { name: { en: 'X.509 Issuer Trust', zh: '签发者证书信任链' }, val: { en: 'Untrusted Self-Signed Key', zh: '未知自签名证书 (未受信)' }, tone: 'warn' },
    ],
  },
] as const;

export function OriginMarkEvidenceMatrix() {
  const [active, setActive] = useState(0);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = OM_SCENARIOS[active];

  return (
    <figure className="ped-figure" id="originmark-evidence-matrix">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Forensic Semantics · Why One Boolean Verdict Lies" zh="取证语义拆解 · 为什么单一“真/伪”布尔标签必然误导审核员？" />
          </span>
          <h4>
            <Localized
              en="Interactive four-channel orthogonal evidence matrix across real distribution scenarios"
              zh="真实流通场景下四维正交证据通道的独立响应表现"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换取证场景' : 'Select provenance scenario'}>
          {OM_SCENARIOS.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              className="ped-tab"
              data-active={i === active || undefined}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <strong><Localized {...sc.label} /></strong>
            </button>
          ))}
        </div>

        <p className="ped-scenario-desc"><Localized {...cur.desc} /></p>

        <div className="ped-matrix-grid" aria-live="polite">
          {cur.channels.map(ch => (
            <div className={`ped-matrix-cell ped-matrix-cell--${ch.tone}`} key={ch.name.en}>
              <span><Localized {...ch.name} /></span>
              <strong><Localized {...ch.val} /></strong>
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <Localized
          en="Keeping signal-domain watermarks, cryptographic integrity, and PKI issuer trust orthogonal prevents stripped metadata from looking like forgery and prevents self-signed keys from masquerading as verified origin."
          zh="将信号域频谱、多比特载荷、密码学完整性与 PKI 证书信任链正交解耦，既避免把平台清洗元数据误判为篡改，也防止自签名伪造外壳冒充受控源头。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   6. EPUB Toolkit Interactive Font-Pooling & Lazy-Seek Memory Calculator
   ============================================================================ */
const EPUB_SCALES = [
  {
    vols: 2,
    label: { en: '2 Volumes (Duology)', zh: '2 卷合集（双卷本）' },
    naiveFileMb: 34,
    pooledFileMb: 19,
    eagerRamMb: 210,
    lazyRamMb: 8,
  },
  {
    vols: 5,
    label: { en: '5 Volumes (Series)', zh: '5 卷丛书（中篇系列）' },
    naiveFileMb: 85,
    pooledFileMb: 25,
    eagerRamMb: 540,
    lazyRamMb: 11,
  },
  {
    vols: 10,
    label: { en: '10 Volumes (CJK Omnibus)', zh: '10 卷长篇合订本（含内嵌字体）' },
    naiveFileMb: 170,
    pooledFileMb: 35,
    eagerRamMb: 1120,
    lazyRamMb: 16,
  },
] as const;

export function EpubPoolSavingsSchematic() {
  const [idx, setIdx] = useState(2);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = EPUB_SCALES[idx];

  return (
    <figure className="ped-figure" id="epub-pool-calculator">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Quantitative Intuition · Why Naive Mergers Crash Mobile Readers" zh="定量直觉测算 · 为什么十卷中文电子书直接拼接会撑爆阅读器？" />
          </span>
          <h4>
            <Localized
              en="Comparing archive size and peak browser RAM across multi-volume CJK collections (15 MB embedded font + 2 MB chapters/art per volume)"
              zh="按每卷内嵌 15 MB 中文字体 + 2 MB 图文测算：粗暴拼接 vs. 哈希池化与中央目录惰性索引"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '选择合订本卷数' : 'Select volume count'}>
          {EPUB_SCALES.map((item, i) => (
            <button
              key={item.vols}
              type="button"
              className="ped-tab"
              data-active={i === idx || undefined}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              <strong><Localized {...item.label} /></strong>
            </button>
          ))}
        </div>

        <div className="ped-dual-cards" aria-live="polite">
          <div className="ped-subcard">
            <div className="ped-subcard-head">
              <strong><Localized en="Output Omnibus File Size" zh="最终生成的合订本文件体积" /></strong>
              <span className="ped-badge ped-badge--accent">
                −{Math.round((1 - cur.pooledFileMb / cur.naiveFileMb) * 100)}%
              </span>
            </div>
            <div className="ped-tau-bars">
              <div className="ped-meter-row">
                <div className="ped-meter-top">
                  <span><Localized en="Naive v1/..vN/ folder prefix" zh="朴素目录前缀拼接 (重复字体)" /></span>
                  <strong>{cur.naiveFileMb} MB</strong>
                </div>
                <div className="ped-meter-track">
                  <div className="ped-meter-fill ped-meter-fill--warn" style={{ width: `${(cur.naiveFileMb / 170) * 100}%` }} />
                </div>
              </div>
              <div className="ped-meter-row">
                <div className="ped-meter-top">
                  <span><Localized en="EPUB Toolkit SHA-256 Asset Pool" zh="EPUB Toolkit 内容哈希池化" /></span>
                  <strong>{cur.pooledFileMb} MB</strong>
                </div>
                <div className="ped-meter-track">
                  <div className="ped-meter-fill ped-meter-fill--good" style={{ width: `${(cur.pooledFileMb / 170) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="ped-subcard ped-subcard--highlight">
            <div className="ped-subcard-head">
              <strong><Localized en="Queue & TOC Preview Peak RAM" zh="入队与目录预览阶段峰值内存" /></strong>
              <span className="ped-badge ped-badge--accent">{cur.lazyRamMb} MB</span>
            </div>
            <div className="ped-tau-bars">
              <div className="ped-meter-row">
                <div className="ped-meter-top">
                  <span><Localized en="Eager full-archive JSZip inflation" zh="入队即全量解压所有条目" /></span>
                  <strong>{cur.eagerRamMb} MB</strong>
                </div>
                <div className="ped-meter-track">
                  <div className="ped-meter-fill ped-meter-fill--warn" style={{ width: `${Math.min(100, (cur.eagerRamMb / 1120) * 100)}%` }} />
                </div>
              </div>
              <div className="ped-meter-row">
                <div className="ped-meter-top">
                  <span><Localized en="Phase-1 ZIP Central Directory seek" zh="阶段一仅读取末尾中央目录与 XML" /></span>
                  <strong>{cur.lazyRamMb} MB</strong>
                </div>
                <div className="ped-meter-track">
                  <div className="ped-meter-fill ped-meter-fill--indigo" style={{ width: `${Math.max(4, (cur.lazyRamMb / 1120) * 100)}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Pooling identical fonts eliminates O(N) binary bloat while still recording every volume’s original font path inside META-INF/epub-toolkit-merge.json for lossless splitting."
          zh="内容哈希池化消除了随卷数线性膨胀的重复字体体积，同时将每卷原本的字体路径记录在 META-INF 合并清单中，拆书时依然按原路径逐卷无损还原。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   7. Personal Agent Context Budget & Group-Chat Privacy Firewall Explorer
   ============================================================================ */
const AGENT_CONTEXTS = [
  {
    id: 'direct',
    label: { en: '1-on-1 Personal Inbox / DM', zh: '个人网页工作台 / 一对一私聊' },
    sysPct: 16,
    turnPct: 56,
    memPct: 28,
    note: {
      en: 'Direct owner session verified: recent turns take priority, and remaining token budget is filled with confirmed, revocable personal memories.',
      zh: '经身份层核实为成员本人私密会话：近期对话优先占用主配额，剩余预算允许按相关性装载已确认且随时可撤回的个人长期记忆。',
    },
  },
  {
    id: 'group',
    label: { en: 'Multi-Member QQ / WeChat Group', zh: '多人共享 QQ 群 / 微信群' },
    sysPct: 16,
    turnPct: 84,
    memPct: 0,
    note: {
      en: 'Group channel detected: personal memory table queries are physically short-circuited at entry (0% allocation)—eliminating prompt-injection privacy leaks.',
      zh: '识别到多成员群聊上下文：装配器在函数入口直接物理短路个人记忆表查询（0% 配额），无论群内如何诱导提问均不可能带出私人记忆。',
    },
  },
  {
    id: 'watch',
    label: { en: 'Scheduled Background Watch', zh: '后台定时追踪子运行' },
    sysPct: 20,
    turnPct: 68,
    memPct: 12,
    note: {
      en: 'Pinned published snapshot + deduplicated feed diffs occupy the primary window; write tools suspend to SQLite with zero worker hold until owner approval.',
      zh: '锁定的发布快照指令与去重后的确定性增量条目占据主窗口；一旦触及外部写入立即序列化摘要落盘挂起，工作线程零驻留释放。',
    },
  },
] as const;

export function AgentContextFirewallSchematic() {
  const [idx, setIdx] = useState(0);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = AGENT_CONTEXTS[idx];

  return (
    <figure className="ped-figure" id="agent-context-firewall">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Privacy & State Architecture · Deterministic Context Assembly" zh="隐私边界与预算装配 · 单聊与群聊的架构级硬隔离" />
          </span>
          <h4>
            <Localized
              en="How token budget allocation and personal memory access change structurally by channel scope"
              zh="不同触发渠道下的上下文预算切分与个人私有记忆物理防火墙"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换会话渠道类型' : 'Select session channel kind'}>
          {AGENT_CONTEXTS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="ped-tab"
              data-active={i === idx || undefined}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              <strong><Localized {...item.label} /></strong>
            </button>
          ))}
        </div>

        <div className="ped-stack-bar" aria-hidden="true">
          <div className="ped-seg ped-seg--sys" style={{ width: `${cur.sysPct}%` }}>
            <span>{zh ? `快照指令 ${cur.sysPct}%` : `Snapshot ${cur.sysPct}%`}</span>
          </div>
          <div className="ped-seg ped-seg--turns" style={{ width: `${cur.turnPct}%` }}>
            <span>{zh ? `当前会话 / 增量证据 ${cur.turnPct}%` : `Active Turns / Diffs ${cur.turnPct}%`}</span>
          </div>
          {cur.memPct > 0 && (
            <div className="ped-seg ped-seg--mem" style={{ width: `${cur.memPct}%` }}>
              <span>{zh ? `个人记忆 ${cur.memPct}%` : `Memory ${cur.memPct}%`}</span>
            </div>
          )}
        </div>

        <p className="ped-interval-caption" aria-live="polite">
          <Localized {...cur.note} />
        </p>
      </div>
      <figcaption>
        <Localized
          en="Privacy boundaries enforced in SQL/TypeScript control code rather than system-prompt polite requests cannot be bypassed by adversarial group chat messages."
          zh="把隐私隔离建立在装配层代码短路而非“请勿透露隐私”的提示词祈使句上，才能从根源上免疫群聊提示词注入。"
        />
      </figcaption>
    </figure>
  );
}
