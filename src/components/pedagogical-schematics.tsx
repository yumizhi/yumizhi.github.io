'use client';

import { useState } from 'react';
import { Localized, useLanguage } from './language';
import './pedagogical-schematics.css';

/* ============================================================================
   1. TIDE Paradigm Comparison (Pure Mechanism — Zero Benchmark Numbers)
   ============================================================================ */
export function TideParadigmCompare() {
  const rows = [
    {
      tag: { en: 'Post-Processing (Pixel / DCT)', zh: '事后像素 / 传统频域水印' },
      flow: [
        { en: 'Decoded Image x₀', zh: '完整解码图像 x₀', accent: false },
        { en: 'Shallow Additive +δ', zh: '表层叠加微弱扰动 +δ', accent: false },
        { en: 'Resampling / Re-encoding', zh: '几何重采样 · 有损重编码', accent: false },
      ],
      verdict: {
        en: 'Preserves layout, decouples from deep latent structure',
        zh: '不改变构图，但未进入生成潜流形，表层信号易被洗去',
      },
      optimal: false,
    },
    {
      tag: { en: 'Initial-Noise Write (t = T)', zh: '初始高斯噪声覆写 (t = T)' },
      flow: [
        { en: 'Overwrite z_T Spectrum', zh: '覆写起点 z_T 频域环带', accent: true },
        { en: 'Full Trajectory Integration', zh: '全轨迹非线性逐步积分', accent: false },
        { en: 'Altered Global Pose x₀′', zh: '全局空间相位与朝向漂移', accent: false },
      ],
      verdict: {
        en: 'Deeply embedded, but shifts early layout bifurcation',
        zh: '信号深植于轨迹，但扰动了早期低频构图的分岔起点',
      },
      optimal: false,
    },
    {
      tag: { en: 'Mid-Step Write + Π⊥ Guide (t = τ)', zh: '中段注入 + 正交补空间引导 (t = τ)' },
      flow: [
        { en: 'Lock Coarse Pose (T → τ)', zh: '前段自然锁定构图 (T → τ)', accent: false },
        { en: 'Conjugate Ring + c_wm', zh: '第 τ 步写入共轭环与条件', accent: true },
        { en: 'Orthogonal Π⊥ (τ → 0)', zh: '正交补空间无冲突传播', accent: true },
      ],
      verdict: {
        en: 'Decouples low-frequency pose from mid-band spectral survival',
        zh: '在锁定低频拓扑的前提下，将频谱证据编织进中高频结构',
      },
      optimal: true,
    },
  ] as const;

  return (
    <figure className="ped-figure" id="tide-paradigm-compare">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Mechanism Comparison · Three Injection Paradigms" zh="机制对比 · 三种水印介入时机的动力学差异" />
          </span>
          <h4>
            <Localized
              en="How intervention timing along the reverse ODE trajectory governs layout invariance"
              zh="介入时刻如何决定逆向去噪轨迹的构图不变性与频谱深度"
            />
          </h4>
        </div>
        <div className="ped-paradigm-rows">
          {rows.map(row => (
            <div className="ped-paradigm-row" key={row.tag.en} data-state={row.optimal ? 'optimal' : 'normal'}>
              <div className="ped-paradigm-label">
                <strong><Localized {...row.tag} /></strong>
              </div>
              <div className="ped-paradigm-chain">
                {row.flow.map((node, idx) => (
                  <div className="ped-chain-item" key={node.en}>
                    <span className={node.accent ? 'ped-node ped-node--accent' : 'ped-node'}><Localized {...node} /></span>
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
          en="Intervening after coarse spatial layout has crystallized (t = τ) while steering remaining updates through the orthogonal complement Π⊥ avoids both early pose drift and shallow post-hoc fragility."
          zh="在粗粒度空间构图凝聚成型后（t = τ）切入，并沿文本子空间的正交补方向 Π⊥ 推进后续去噪，同时规避了早期构图漂移与事后表层脆弱性。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   2. TIDE Frequency-Band Phase Transition Explorer (Pure Dynamical Intuition)
   ============================================================================ */
const TAU_PHASES = [
  {
    id: 'early',
    title: { en: 'High-Noise Regime (t → T)', zh: '高噪拓扑分岔期 (t → T)' },
    sub: { en: 'Before layout crystallization', zh: '全局构图尚未凝聚' },
    bands: [
      { band: { en: 'Low-Freq Pose (DC)', zh: '低频空间方位 (DC)' }, state: { en: 'Unstable · Forming', zh: '高敏未定 · 正在分岔' }, active: true },
      { band: { en: 'Mid-Band Annulus M', zh: '中频环形掩码带 M' }, state: { en: 'Coupled to layout', zh: '与全局轮廓强耦合' }, active: false },
      { band: { en: 'High-Freq Texture', zh: '高频局部细节纹理' }, state: { en: 'Pure Gaussian noise', zh: '完全淹没于高斯噪声' }, active: false },
    ],
    note: {
      en: 'At high noise scales, U-Net self-attention maps global spatial relationships across the entire canvas. Modifying mid-frequency Fourier phases here alters the attractor basin that determines subject orientation.',
      zh: '在高噪声区间，U-Net 的自注意力层正在全图尺度上协商主体朝向与前景分割；此时改写频域相位会直接改变动力学吸引域，导致主体姿态发生翻转。',
    },
  },
  {
    id: 'tau',
    title: { en: 'Phase Boundary (t = τ)', zh: '频谱相变临界点 (t = τ)' },
    sub: { en: 'Coarse locked, mid-band open', zh: '低频已锁定，中频正展开' },
    bands: [
      { band: { en: 'Low-Freq Pose (1 − M)', zh: '掩码外低频核 (1 − M)' }, state: { en: 'Frozen · Pose locked', zh: '相位定型 · 锁定构图' }, active: false },
      { band: { en: 'Mid-Band Annulus M', zh: '中频环形掩码带 M' }, state: { en: 'Conjugate Write M ⊙ W', zh: '写入共轭对称环 M ⊙ W' }, active: true },
      { band: { en: 'Tangent Subspace B_t', zh: '文本切子空间 B_t' }, state: { en: 'Orthogonal Guard Π⊥', zh: '正交投影剥离冲突' }, active: true },
    ],
    note: {
      en: 'Once the low-frequency signal-to-noise ratio crosses unity, object pose is anchored inside (1 − M) ⊙ Z_τ. Injecting W into the mid-frequency annulus M and guiding subsequent steps orthogonal to B_t weaves the pattern into structural edges without rotating the subject.',
      zh: '当低频分量信噪比跨过临界点后，主体方位已被安全锁定在 (1 − M) ⊙ Z_τ 中；此时在环形中频带 M 注入共轭水印 W，并沿文本切空间 B_t 的正交补方向引导后续步骤，可在不扭转构图的前提下将信号编织进深层结构。',
    },
  },
  {
    id: 'late',
    title: { en: 'Fine-Detail Regime (t → 0)', zh: '末段高频纹理期 (t → 0)' },
    sub: { en: 'Geometry already frozen', zh: '几何结构已停止演化' },
    bands: [
      { band: { en: 'Low-Freq Pose (DC)', zh: '低频空间方位 (DC)' }, state: { en: 'Immutable', zh: '完全固化' }, active: false },
      { band: { en: 'Mid-Band Annulus M', zh: '中频环形掩码带 M' }, state: { en: 'Too few steps left', zh: '剩余去噪步不足以耦合' }, active: false },
      { band: { en: 'High-Freq Texture', zh: '高频局部细节纹理' }, state: { en: 'Surface-only grain', zh: '仅作用于表层微纹理' }, active: true },
    ],
    note: {
      en: 'Near t → 0, the noise schedule ᾱ_t approaches 1 and the U-Net performs only local pixel polishing. A late Fourier edit cannot propagate into multi-scale structural features and behaves like a fragile surface perturbation.',
      zh: '临近去噪终点时 ᾱ_t 趋近于 1，网络仅做极小尺度的表层像素润色；过晚写入的频域信号已无法通过多尺度卷积向结构特征渗透，退化为易受有损压缩抹除的表层微纹。',
    },
  },
] as const;

export function TideTauTradeoffExplorer() {
  const [idx, setIdx] = useState(1);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = TAU_PHASES[idx];

  return (
    <figure className="ped-figure" id="tide-tau-explorer">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Frequency Dynamics · Phase Transition Along the Trajectory" zh="频域动力学 · 去噪轨迹上的频率相变与介入窗口" />
          </span>
          <h4>
            <Localized
              en="Why step τ sits at the boundary between low-frequency pose locking and mid-frequency structural formation"
              zh="为什么注入时刻 τ 恰好对应“低频构图定型”与“中频结构展开”的相变分界点"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '选择轨迹演化阶段' : 'Select trajectory regime'}>
          {TAU_PHASES.map((phase, i) => (
            <button
              key={phase.id}
              type="button"
              className="ped-tab"
              data-active={i === idx || undefined}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              <strong><Localized {...phase.title} /></strong>
              <small><Localized {...phase.sub} /></small>
            </button>
          ))}
        </div>

        <div className="ped-phase-bands" aria-live="polite">
          {cur.bands.map(b => (
            <div className="ped-band-card" key={b.band.en} data-highlight={b.active || undefined}>
              <span><Localized {...b.band} /></span>
              <strong><Localized {...b.state} /></strong>
            </div>
          ))}
        </div>

        <p className="ped-interval-caption">
          <Localized {...cur.note} />
        </p>
      </div>
      <figcaption>
        <Localized
          en="Reverse diffusion resolves spatial frequencies from coarse to fine: step τ separates early global topology formation from orthogonal mid-band watermark propagation."
          zh="逆向扩散按“由低频到高频”的顺序依次收束空间特征：中间步 τ 恰好将早期的全局拓扑凝聚与后期的中频正交传播解耦开来。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   3. SASBO ARM Antithetic Interval Schematic (Pure Monochrome & Plum)
   ============================================================================ */
export function SasboArmIntervalSchematic() {
  const [prob, setProb] = useState<'low' | 'mid' | 'high'>('low');
  const { language } = useLanguage();
  const zh = language === 'zh';

  const pVal = prob === 'low' ? 0.22 : prob === 'mid' ? 0.5 : 0.82;
  const leftEnd = pVal * 100;
  const rightStart = (1 - pVal) * 100;

  return (
    <figure className="ped-figure" id="sasbo-arm-intervals">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Variance Reduction · Antithetic Interval Symmetry" zh="零基线方差削减 · 单位区间上的对偶重叠抵消" />
          </span>
          <h4>
            <Localized
              en="Coupling M⁻ = 1[u < p] and M⁺ = 1[u > 1 − p] on a single uniform draw u ∈ [0, 1]"
              zh="共享均匀随机数 u ∈ [0, 1] 时对偶掩码 M⁻ 与 M⁺ 的对称抵消机制"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换伯努利概率区间' : 'Select probability regime'}>
          <button type="button" className="ped-tab" data-active={prob === 'low' || undefined} aria-pressed={prob === 'low'} onClick={() => setProb('low')}>
            <strong>p &lt; ½ (p → 0)</strong>
            <small><Localized en="Central zero-gate zone" zh="中部同为关闭，两侧对称激活" /></small>
          </button>
          <button type="button" className="ped-tab" data-active={prob === 'mid' || undefined} aria-pressed={prob === 'mid'} onClick={() => setProb('mid')}>
            <strong>p = ½</strong>
            <small><Localized en="Complementary partition" zh="全区间互补，集中裁决边界" /></small>
          </button>
          <button type="button" className="ped-tab" data-active={prob === 'high' || undefined} aria-pressed={prob === 'high'} onClick={() => setProb('high')}>
            <strong>p &gt; ½ (p → 1)</strong>
            <small><Localized en="Central active-overlap zone" zh="中部重叠同开，损失差归零" /></small>
          </button>
        </div>

        <div className="ped-interval-box">
          <div className="ped-interval-row">
            <span>M⁻ = 1[u &lt; p]</span>
            <div className="ped-unit-bar">
              <div className="ped-bar-active ped-bar-active--ink" style={{ left: 0, width: `${leftEnd}%` }}>
                <b>M⁻ = 1</b>
              </div>
            </div>
          </div>

          <div className="ped-interval-row">
            <span>M⁺ = 1[u &gt; 1−p]</span>
            <div className="ped-unit-bar">
              <div className="ped-bar-active ped-bar-active--plum" style={{ left: `${rightStart}%`, width: `${leftEnd}%` }}>
                <b>M⁺ = 1</b>
              </div>
            </div>
          </div>

          <div className="ped-interval-axis">
            <span>u = 0</span>
            <span>u = ½ (u − ½ = 0)</span>
            <span>u = 1</span>
          </div>

          <p className="ped-interval-caption" aria-live="polite">
            {prob === 'low' && (
              <Localized
                en="When p < ½, the central interval [p, 1 − p] yields M⁻ = M⁺ = 0, so F(M⁺) − F(M⁻) vanishes identically. Only the two symmetric outer tails [0, p) and (1 − p, 1] contribute nonzero differences."
                zh="当 p < ½ 时，中部区间 [p, 1 − p] 上两张掩码同时取 0，分类损失差恒等于零；仅有左右两端各宽为 p 的对称尾部产生有效差分信号。"
              />
            )}
            {prob === 'mid' && (
              <Localized
                en="When p = ½, the two active intervals meet at u = ½ without overlap or gap: every random draw flips exactly one mask, focusing gradient estimation entirely on undecided boundary gates."
                zh="当 p = ½ 时，左端 [0, ½) 与右端 (½, 1] 在中心点精准衔接，每次抽样都恰好只打开其中一个开关，将梯度估计全部聚焦于尚未定型的边界坐标。"
              />
            )}
            {prob === 'high' && (
              <Localized
                en="When p > ½, the two intervals overlap across [1 − p, p] where M⁻ = M⁺ = 1. The loss difference F(M⁺) − F(M⁻) vanishes across the entire overlap, silencing already-selected coordinates."
                zh="当 p > ½ 时，两区间在中部 [1 − p, p] 发生大面积重叠且同时取 1，重叠区内的损失差再次恒等于零——已经高度确定保留的坐标自动停止向外注入梯度方差。"
              />
            )}
          </p>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Antithetic coupling silences coordinates whose probabilities have already approached 0 or 1, concentrating gradient signal strictly on uncertain candidate gates."
          zh="对偶耦合使概率已趋近 0 或 1 的确定性坐标在绝大多数抽样下自动抵消损失差，无需任何额外基线网络即可消除高维离散搜索的梯度方差。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   4. SAM Worked Pixel-Projection Geometry (Pure Symbolic 2aε − ε² vs 3ε²)
   ============================================================================ */
export function SamPixelSavingsSchematic() {
  return (
    <figure className="ped-figure" id="sam-pixel-paradox">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Closed-Form Projection Geometry · Spatial Pixel vs. Channel Sparsity" zh="闭式投影几何 · 空间像素预算与单通道峰值截断损耗" />
          </span>
          <h4>
            <Localized
              en="Why a balanced three-channel shift saves more Frobenius projection error than a clipped single-channel spike"
              zh="为什么在 |z − x|∞ ≤ ε 截断下，三通道协同位移比单通道尖峰挽回更多平方误差"
            />
          </h4>
        </div>

        <div className="ped-dual-cards">
          <div className="ped-subcard">
            <div className="ped-subcard-head">
              <strong><Localized en="Position A · Single-Channel Spike (a, 0, 0)" zh="空间位置 A · 单通道尖峰提案 (a, 0, 0)" /></strong>
              <span className="ped-badge">S_A = 2aε − ε²</span>
            </div>
            <div className="ped-rgb-bars">
              <div><span>R</span><div className="ped-rgb-track"><i style={{ width: '92%' }} /><b style={{ left: '50%' }} /></div><small>a &gt; ε → clip ε</small></div>
              <div><span>G</span><div className="ped-rgb-track"><i style={{ width: '2%' }} /></div><small>0</small></div>
              <div><span>B</span><div className="ped-rgb-track"><i style={{ width: '2%' }} /></div><small>0</small></div>
            </div>
            <p>
              <Localized
                en="Dropping position A costs a². Retaining and clipping it to ε still leaves (a − ε)² truncation error, so the net error reduction is a² − (a − ε)² = 2aε − ε², while G and B sit unused."
                zh="若舍弃位置 A，误差为 a²；若保留并按上界裁剪至 ε，仍会留下 (a − ε)² 的截断残差，因此保留该像素实际挽回的净误差仅为 a² − (a − ε)² = 2aε − ε²，且 G、B 两通道完全闲置。"
              />
            </p>
          </div>

          <div className="ped-subcard ped-subcard--highlight">
            <div className="ped-subcard-head">
              <strong><Localized en="Position B · Balanced Tri-Channel (±ε, ±ε, ±ε)" zh="空间位置 B · 三通道均衡提案 (±ε, ±ε, ±ε)" /></strong>
              <span className="ped-badge ped-badge--accent">S_B = 3ε²</span>
            </div>
            <div className="ped-rgb-bars">
              <div><span>R</span><div className="ped-rgb-track"><i style={{ width: '50%' }} /></div><small>±ε (0 clip loss)</small></div>
              <div><span>G</span><div className="ped-rgb-track"><i style={{ width: '50%' }} /></div><small>±ε (0 clip loss)</small></div>
              <div><span>B</span><div className="ped-rgb-track"><i style={{ width: '50%' }} /></div><small>±ε (0 clip loss)</small></div>
            </div>
            <p>
              <Localized
                en="All three channels lie within [−ε, +ε] with zero truncation waste. Occupying the exact same single spatial pixel slot reduces squared Frobenius distance by ε² + ε² + ε² = 3ε² (exceeding S_A whenever a < 2ε)."
                zh="R、G、B 三个通道均恰好位于合法区间 [−ε, +ε] 内，零截断损耗；在仅占用同一个空间像素名额的前提下，完整消除 ε² + ε² + ε² = 3ε² 的平方距离（当 a < 2ε 时严格优于位置 A）。"
              />
            </p>
          </div>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Ranking pixels by S_i = Σ [d² − (d − clip(d))²] solves the joint (ℓ₀, ℓ∞) projection globally in closed form."
          zh="按净误差削减量 S_i = Σ [d² − (d − clip(d))²] 对全部空间位置排序并取前 k 项，即可闭式求得联合 (ℓ₀, ℓ∞) 投影的全局最优解。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   5. OriginMark Orthogonal Evidence Semantics (Pure Symbolic State Matrix)
   ============================================================================ */
const OM_SCENARIOS = [
  {
    id: 'official',
    label: { en: 'Signed Watermarked Release', zh: '完成闭环签发的受保护图像' },
    desc: {
      en: 'Both signal-domain frequencies and container-level JUMBF manifests survive intact.',
      zh: '容器级 C2PA 签名清单与像素级频域水印均完好无损。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral Channel', zh: '零比特频谱水印通道' }, val: { en: 'Matched within calibrated cutoff', zh: '命中同分布校准阈值内' }, active: true },
      { name: { en: 'Multi-Bit Payload Channel', zh: '多比特载荷解码通道' }, val: { en: 'Decoded run identifier', zh: '解析出有效签发标识' }, active: true },
      { name: { en: 'C2PA Manifest Integrity', zh: 'C2PA 容器哈希完整性' }, val: { en: 'JUMBF asset digest matches bytes', zh: '清单资产摘要与字节一致' }, active: true },
      { name: { en: 'X.509 Certificate Trust', zh: 'X.509 签发机构信任链' }, val: { en: 'Anchored to trusted root CA', zh: '验证通过受信任根证书链' }, active: true },
    ],
  },
  {
    id: 'social',
    label: { en: 'Metadata-Stripped Social Image', zh: '经历平台清洗转发的图像' },
    desc: {
      en: 'Social transcoding strips all JUMBF container boxes while mid-frequency spectral energy survives.',
      zh: '社交平台重编码剥离了全部容器元数据块，但潜空间中频环带信号得以留存。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral Channel', zh: '零比特频谱水印通道' }, val: { en: 'Matched via partial inversion', zh: '经空提示词部分反演检出' }, active: true },
      { name: { en: 'Multi-Bit Payload Channel', zh: '多比特载荷解码通道' }, val: { en: 'Optional / mode-dependent', zh: '按任务模式独立评估' }, active: false },
      { name: { en: 'C2PA Manifest Integrity', zh: 'C2PA 容器哈希完整性' }, val: { en: 'No manifest present in file', zh: '容器内无凭证（非篡改报错）' }, active: false },
      { name: { en: 'X.509 Certificate Trust', zh: 'X.509 签发机构信任链' }, val: { en: 'Not applicable without manifest', zh: '无签名载体，跳过证书评估' }, active: false },
    ],
  },
  {
    id: 'spoof',
    label: { en: 'Self-Signed External Image', zh: '第三方自签名封装的无水印图' },
    desc: {
      en: 'An unmarked image wrapped in a syntactically valid C2PA manifest signed by an unverified key.',
      zh: '一张外部无水印图片被未知私钥重新封装了结构合法的 C2PA 清单。',
    },
    channels: [
      { name: { en: 'Zero-Bit Spectral Channel', zh: '零比特频谱水印通道' }, val: { en: 'No spectral ring detected', zh: '频谱距离位于无水印分布区' }, active: false },
      { name: { en: 'Multi-Bit Payload Channel', zh: '多比特载荷解码通道' }, val: { en: 'No payload signal', zh: '未检出有效载荷' }, active: false },
      { name: { en: 'C2PA Manifest Integrity', zh: 'C2PA 容器哈希完整性' }, val: { en: 'Cryptographic hash intact', zh: '当前字节与该自签名哈希一致' }, active: true },
      { name: { en: 'X.509 Certificate Trust', zh: 'X.509 签发机构信任链' }, val: { en: 'Signer not in trust store', zh: '签发证书不在受信锚点列表内' }, active: false },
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
            <Localized en="Forensic Semantics · Orthogonal Four-Channel Evidence Model" zh="取证语义 · 四维正交证据通道的状态解耦" />
          </span>
          <h4>
            <Localized
              en="Why separating signal detection, payload decoding, manifest integrity, and PKI trust prevents false attribution"
              zh="为什么将频谱检测、载荷解码、容器签名完整性与证书信任链正交呈现能够避免误判"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换流通场景' : 'Select distribution scenario'}>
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
            <div className="ped-matrix-cell" data-active={ch.active || undefined} key={ch.name.en}>
              <span><Localized {...ch.name} /></span>
              <strong><Localized {...ch.val} /></strong>
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <Localized
          en="Each channel reports only the invariant its underlying math can verify—never conflating missing container metadata with pixel forgery."
          zh="每个证据维度只陈述其底层数学机制能够证实的客观事实，绝不把容器元数据丢失与像素伪造混为一谈。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   6. EPUB Toolkit Bidirectional Archive Mapping (Pure Structural Invariants)
   ============================================================================ */
const EPUB_INVARIANTS = [
  {
    id: 'namespace',
    title: { en: 'Document Namespace Isolation', zh: '文档命名空间前缀隔离' },
    sub: { en: 'Preventing chapter & stylesheet collisions', zh: '消除跨卷同名文件互相覆盖' },
    left: {
      head: { en: 'Source Volumes (Colliding Paths)', zh: '合并前各分卷（存在同名冲突）' },
      body: {
        en: 'Volume A and Volume B both place chapters at OEBPS/Text/chapter01.xhtml and styles at OEBPS/Styles/book.css with identical XML manifest IDs.',
        zh: '分卷 A 与分卷 B 均包含 OEBPS/Text/chapter01.xhtml 与 OEBPS/Styles/book.css，且 OPF 清单内的 item id 完全重名。',
      },
    },
    right: {
      head: { en: 'Omnibus & Split Restoration', zh: '合订本隔离槽位与逆向还原' },
      body: {
        en: 'Documents relocate under v1/ and v2/ prefixes with deterministic ID namespaces while META-INF/epub-toolkit-merge.json records their literal origin paths for exact split restoration.',
        zh: '合订本按 v1/、v2/ 目录与命名空间前缀隔离所有文档节点，同时在 META-INF 合并清单中记录原始字面路径，拆书时原样剥离前缀。',
      },
    },
  },
  {
    id: 'pool',
    title: { en: 'Content-Hash Binary Pooling', zh: '内容哈希二进制资源池化' },
    sub: { en: 'Many-to-one merge, one-to-many split', zh: '合并多对一折叠，拆分一对多扇出' },
    left: {
      head: { en: 'Many-to-One Deduplication', zh: '合并期：多对一哈希去重' },
      body: {
        en: 'Embedded CJK fonts and recurring illustrations are hashed by uncompressed SHA-256 content; byte-identical assets across N volumes collapse into one canonical archive entry.',
        zh: '对各卷内嵌字体与重复插图计算未压缩字节的 SHA-256 摘要；跨卷字节完全一致的重型资源在合订本内仅存储唯一一份物理实体。',
      },
    },
    right: {
      head: { en: 'One-to-Many Rehydration', zh: '拆分期：一对多路径回填' },
      body: {
        en: 'During splitting, the single pooled binary stream is copied back to every volume’s historical path (even if Volume 1 called it Fonts/a.otf and Volume 2 called it assets/b.otf).',
        zh: '拆分引擎读取双向资源映射表，将共享池中的单份字节流分别复制回各卷最初引用的原始路径（即使各卷当初的文件名与目录深度完全不同）。',
      },
    },
  },
  {
    id: 'uri',
    title: { en: 'Single-Pass RFC 3986 URI Codec', zh: '单遍 RFC 3986 相对路径编解码' },
    sub: { en: 'Zero double-decoding on %25 & CJK names', zh: '杜绝二次百分号解码与相对层级错位' },
    left: {
      head: { en: 'Directory Depth Re-computation', zh: '跨层级 POSIX 相对深度重算' },
      body: {
        en: 'When Volume 2’s stylesheet moves deeper into v2/ while its font pools into v1/, relative url(../Fonts/serif.otf) is recomputed across the exact POSIX tree delta.',
        zh: '当第二卷样式表迁入深层子目录而其引用的字体被池化至公共槽位时，解析器按源宿目录的 POSIX 树深度差精确重算 ../ 相对层级。',
      },
    },
    right: {
      head: { en: 'Fragment & Literal %25 Preservation', zh: '锚点保留与单次转义守卫' },
      body: {
        en: 'Query strings and #fragment anchors are detached before a single percent-decode lookup against literal ZIP entry keys, then re-encoded once.',
        zh: '先剥离 #章节锚点，对路径分段严格执行单次百分号解码以匹配 ZIP 字面键名，重写后再单次编码拼回锚点，彻底免疫 %25 二次解码损坏。',
      },
    },
  },
] as const;

export function EpubPoolSavingsSchematic() {
  const [idx, setIdx] = useState(0);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = EPUB_INVARIANTS[idx];

  return (
    <figure className="ped-figure" id="epub-pool-calculator">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Reversible Compiler Invariants · Algebraic Round-Trip Contract" zh="可逆归档编译不变量 · 合并与拆分的代数逆运算契约" />
          </span>
          <h4>
            <Localized
              en="Three structural invariants that make merge followed by split an exact identity operation"
              zh="保证“先合并、再拆分”严格等价于恒等还原的三项结构不变量"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换编译器不变量' : 'Select compiler invariant'}>
          {EPUB_INVARIANTS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="ped-tab"
              data-active={i === idx || undefined}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              <strong><Localized {...item.title} /></strong>
              <small><Localized {...item.sub} /></small>
            </button>
          ))}
        </div>

        <div className="ped-dual-cards" aria-live="polite">
          <div className="ped-subcard">
            <div className="ped-subcard-head">
              <strong><Localized {...cur.left.head} /></strong>
              <span className="ped-badge"><Localized en="Forward Pass" zh="正向编译" /></span>
            </div>
            <p><Localized {...cur.left.body} /></p>
          </div>

          <div className="ped-subcard ped-subcard--highlight">
            <div className="ped-subcard-head">
              <strong><Localized {...cur.right.head} /></strong>
              <span className="ped-badge ped-badge--accent"><Localized en="Inverse Pass" zh="逆向还原" /></span>
            </div>
            <p><Localized {...cur.right.body} /></p>
          </div>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Encoding namespace prefixes, content-hash asset pools, and original OPF/spine layouts inside META-INF/epub-toolkit-merge.json turns multi-volume merging into a lossless, reversible transformation."
          zh="将命名空间映射、内容哈希共享池归属与各卷原始 OPF 结构完整编码于 META-INF 合并清单内，使多卷合并成为严格可逆的无损变换。"
        />
      </figcaption>
    </figure>
  );
}

/* ============================================================================
   7. Personal Agent Context Scope & Write-Gate State Machine Explorer
   ============================================================================ */
const AGENT_BOUNDARIES = [
  {
    id: 'direct',
    label: { en: 'Direct Owner Session (1-on-1)', zh: '成员本人一对一私密会话' },
    sub: { en: 'Full memory & citation assembly', zh: '装载个人长期记忆与引文回执' },
    cards: [
      { title: { en: 'Identity & Snapshot Binding', zh: '身份核实与不可变快照绑定' }, body: { en: 'Verifies authenticated member binding and loads the published workflow snapshot.', zh: '核实当前渠道归属成员本人，加载已发布的不可变工作流版本快照。' }, active: false },
      { title: { en: 'Personal Memory Retrieval', zh: '可撤销个人记忆检索注入' }, body: { en: 'Queries confirmed personal memories after reserving primary space for recent dialogue turns.', zh: '在优先保障近期对话上下文后，按相关性检索已确认的个人记忆填入窗口。' }, active: true },
    ],
  },
  {
    id: 'group',
    label: { en: 'Multi-Member Group Channel', zh: '多人共享 QQ 群 / 微信群会话' },
    sub: { en: 'Physical entry-point memory firewall', zh: '装配入口物理短路私人记忆表' },
    cards: [
      { title: { en: 'Hard SQL Short-Circuit', zh: '数据库查询层硬性短路' }, body: { en: 'When channelKind !== "direct", the context assembler skips personal memory tables before prompt construction.', zh: '一旦识别为群聊上下文，装配器在构造提示词前直接跳过个人记忆表查询。' }, active: true },
      { title: { en: 'Zero KV-Cache Leakage', zh: '模型注意力缓存零私密字节' }, body: { en: 'Because private notes never enter the prompt window, adversarial group messages cannot extract them.', zh: '私人记忆从物理上未进入本次模型输入窗口，任何群内诱导提问均无法套出隐私。' }, active: true },
    ],
  },
  {
    id: 'write',
    label: { en: 'External Write Approval Gate', zh: '触及外部写入的工具调用' },
    sub: { en: 'Zero-worker-hold SQLite suspension', zh: '序列化动作摘要并立即释放线程' },
    cards: [
      { title: { en: 'Action Digest Persistence', zh: '规范化参数 SHA-256 摘要落盘' }, body: { en: 'Atomically records awaiting_approval status and the exact canonical tool-argument hash in SQLite, then exits the worker.', zh: '在单个 SQLite 事务内记录等待审批状态与规范化参数哈希，随即释放工作线程（零驻留占用）。' }, active: true },
      { title: { en: 'TOCTOU-Safe Resume', zh: '防篡改摘要核对后单次放行' }, body: { en: 'Upon owner approval hours later, verifies the stored digest matches current arguments before executing the external write.', zh: '数小时后收到主人确认时，重新比对参数摘要分毫不差后方才唤醒执行单次外部写入。' }, active: false },
    ],
  },
] as const;

export function AgentContextFirewallSchematic() {
  const [idx, setIdx] = useState(0);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const cur = AGENT_BOUNDARIES[idx];

  return (
    <figure className="ped-figure" id="agent-context-firewall">
      <div className="ped-card">
        <div className="ped-header">
          <span className="ped-eyebrow">
            <Localized en="Deterministic Isolation · Code Firewalls Over Prompt Wishes" zh="确定性安全边界 · 用装配层代码短路替代脆弱的提示词叮嘱" />
          </span>
          <h4>
            <Localized
              en="How memory visibility and side-effect execution are gated by SQLite state rather than model discretion"
              zh="如何通过 SQLite 状态机与渠道类型守卫在物理层管控记忆可见性与外部副作用"
            />
          </h4>
        </div>

        <div className="ped-tabs" role="group" aria-label={zh ? '切换运行时边界场景' : 'Select runtime boundary scenario'}>
          {AGENT_BOUNDARIES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="ped-tab"
              data-active={i === idx || undefined}
              aria-pressed={i === idx}
              onClick={() => setIdx(i)}
            >
              <strong><Localized {...item.label} /></strong>
              <small><Localized {...item.sub} /></small>
            </button>
          ))}
        </div>

        <div className="ped-dual-cards" aria-live="polite">
          {cur.cards.map(card => (
            <div className={card.active ? 'ped-subcard ped-subcard--highlight' : 'ped-subcard'} key={card.title.en}>
              <div className="ped-subcard-head">
                <strong><Localized {...card.title} /></strong>
              </div>
              <p><Localized {...card.body} /></p>
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <Localized
          en="Enforcing channel scope and write approvals in deterministic control code guarantees privacy and idempotency even under arbitrary prompt inputs or process restarts."
          zh="在确定性控制代码与数据库事务层强制执行渠道隔离和写入审批，确保即便面对恶意提示词注入或服务重启也能严守安全边界。"
        />
      </figcaption>
    </figure>
  );
}
