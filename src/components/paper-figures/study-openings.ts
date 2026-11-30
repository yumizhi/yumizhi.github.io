export const studyOpenings = {
  tide: {
    title: {
      en: 'Why Initial-Noise Watermarking Perturbs Composition',
      zh: '为什么初始噪声水印会改变生成构图',
    },
    paragraphs: [
      {
        en: 'In text-to-image diffusion models, early denoising steps establish coarse spatial layout while later steps refine local geometry and texture. Overwriting Fourier bands in the initial Gaussian latent z_T (as in Tree-Ring) alters the trajectory from step T onward, often shifting object pose or scene structure relative to an unwatermarked generation.',
        zh: '在文生图扩散模型中，早期去噪步决定了全局空间布局，中后期则逐步细化局部几何与纹理。若直接在初始高斯潜变量 z_T 的频域写入图案（如 Tree-Ring），轨迹从第 T 步起便发生偏移，极易改变主体朝向或场景结构。',
      },
      {
        en: 'Delaying injection to an intermediate step τ preserves coarse layout, but naive watermark guidance during the remaining steps (τ → 0) still competes with classifier-free text guidance. TIDE decouples the two: it learns a mid-trajectory Fourier injection jointly with an auxiliary watermark condition, then projects each subsequent watermark update onto the subspace orthogonal to recent text-guidance directions.',
        zh: '将写入推迟至中间步 τ 能保住粗粒度构图，但在后续去噪（τ → 0）中若直接施加固定水印引导，仍会与分类器自由引导（CFG）的文本方向发生冲突。TIDE 通过联合学习中间步频域图案与辅助条件，并在采样时将水印引导实时投影至近期文本方向的正交补空间，在保留可验证频谱信号的同时避免干扰语义生成。',
      },
    ],
  },
  sasbo: {
    title: {
      en: 'Combinatorial Sparsity Without ℓ₁ Relaxation',
      zh: '不依赖 ℓ₁ 松弛的离散稀疏扰动建模',
    },
    paragraphs: [
      {
        en: 'Unlike ℓ₂ or ℓ∞ perturbations that bound continuous magnitudes, the ℓ₀ pseudo-norm counts how many tensor coordinates become nonzero. Relaxing ℓ₀ to ℓ₁ or ranking coordinates by single-step input gradients ignores combinatorial interactions: two pixel channels that look weak individually can flip a classifier together, while early greedy picks often become redundant once neighboring amplitudes adjust.',
        zh: '不同于约束连续幅度的 ℓ₂ 或 ℓ∞ 范数，ℓ₀ 伪范数直接统计非零张量元素的个数。将其松弛为 ℓ₁ 或仅按单步输入梯度贪心选点，都会忽略坐标间的组合效应：单独作用较弱的两个通道组合后足以改变决策边界，而早期贪心选入的位置在邻近幅度更新后往往变得冗余。',
      },
      {
        en: 'SASBO factorizes the perturbation explicitly as δ = M ⊙ E, keeping the coordinate gate M ∈ {0,1} strictly binary during every classifier evaluation while parameterizing its selection probabilities via Bernoulli logits optimized with the unbiased Augment-Reinforce-Merge (ARM) estimator.',
        zh: 'SASBO 将扰动显式分解为 δ = M ⊙ E：每次前向评估都保持坐标掩码 M ∈ {0,1} 的严格离散性，同时将其建模为服从伯努利分布的随机二值变量，借助无偏对偶估计器 ARM 直接更新选中概率，并与有界连续幅度 E 交替迭代。',
      },
    ],
  },
  'sparse-meta-learning': {
    title: {
      en: 'Why Single-Surrogate Sparse Perturbations Overfit',
      zh: '单替代模型下的稀疏扰动为何难以迁移',
    },
    paragraphs: [
      {
        en: 'Under a strict k-pixel budget, every coordinate slot committed to idiosyncrasies of a single white-box surrogate (such as VGG19) displaces a coordinate that would generalize across architectures. Because input gradients vary sharply in high-curvature neighborhoods across convolutional and residual backbones, naive sparse PGD overfits its source classifier.',
        zh: '在最多允许改动 k 个空间像素的严格预算下，每一个为单一白盒替代模型（如 VGG19）局部高曲率特征服务的像素名额，都会挤占更具跨架构共性的位置。不同卷积与残差骨干网在同一点附近的输入梯度方向差异显著，直接在单模型上做稀疏迭代极易过拟合源模型边界。',
      },
      {
        en: 'SAM restructures sparse optimization as episodic meta-learning across a surrogate pool: inner steps follow consensus gradients on a sampled support set, while the outer update evaluates transfer loss on a held-out query architecture before projecting back onto the exact (ℓ₀, ℓ∞) constraint set.',
        zh: 'SAM 将多替代模型上的稀疏优化重塑为元学习任务序列：内层步沿支持集模型的共识梯度构造候选图，外层步则在留出的查询模型上检验跨架构梯度，最后通过闭式（ℓ₀, ℓ∞）稀疏投影将更新拉回预算内。',
      },
    ],
  },
};
